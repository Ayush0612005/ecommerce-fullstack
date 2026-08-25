package com.ayush.ecommerce_backend.service.impl;

import com.ayush.ecommerce_backend.dto.order.OrderResponse;
import com.ayush.ecommerce_backend.dto.order.PlaceOrderRequest;
import com.ayush.ecommerce_backend.entity.*;
import com.ayush.ecommerce_backend.enums.OrderStatus;
import com.ayush.ecommerce_backend.enums.ProductStatus;
import com.ayush.ecommerce_backend.exception.*;
import com.ayush.ecommerce_backend.mapper.OrderMapper;
import com.ayush.ecommerce_backend.repository.*;
import com.ayush.ecommerce_backend.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final ProductRepository productRepository;
    private final AddressRepository addressRepository;
    private final CurrentUserService currentUserService;
    private final OrderMapper orderMapper;
    private final OrderNumberGenerator orderNumberGenerator;
    private final PaymentService paymentService;
    private final CouponService couponService;
    private final CouponRepository couponRepository;

    // ==========================================================
    // Checkout
    // ==========================================================

    @Override
    public OrderResponse checkout(PlaceOrderRequest request) {

        User user = currentUserService.getCurrentUser();

        Cart cart = getCurrentUserCart(user);

        validateCart(cart);

        Address address = getShippingAddress(user, request.getAddressId());

        Order order = createOrder(cart, address, request);

        deductStock(cart);

        clearCart(cart);

        Order savedOrder = orderRepository.save(order);

        couponService.recordCouponUsage(savedOrder);

// Create payment immediately after order is saved
        paymentService.createPayment(savedOrder);

        return orderMapper.toOrderResponse(savedOrder);
    }

    // ==========================================================
    // Get My Orders
    // ==========================================================

    @Override
    @Transactional(readOnly = true)
    public List<OrderResponse> getMyOrders() {

        User user = currentUserService.getCurrentUser();

        return orderRepository
                .findAllByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(orderMapper::toOrderResponse)
                .toList();
    }

    // ==========================================================
    // Get Order By Id
    // ==========================================================

    @Override
    @Transactional(readOnly = true)
    public OrderResponse getOrderById(Long orderId) {

        User user = currentUserService.getCurrentUser();

        Order order = orderRepository
                .findByIdAndUserId(orderId, user.getId())
                .orElseThrow(() ->
                        new OrderNotFoundException("Order not found."));

        return orderMapper.toOrderResponse(order);
    }

    // ==========================================================
    // Helper Methods
    // ==========================================================

    private Cart getCurrentUserCart(User user) {

        return cartRepository.findByUserId(user.getId())
                .orElseThrow(() ->
                        new CartNotFoundException("Cart not found."));
    }

    private void validateCart(Cart cart) {

        if (cart.getCartItems().isEmpty()) {
            throw new EmptyCartException("Cannot checkout with an empty cart.");
        }
    }

    private Address getShippingAddress(User user, Long addressId) {

        return addressRepository
                .findByIdAndUserId(addressId, user.getId())
                .orElseThrow(() ->
                        new AddressNotFoundException("Address not found."));
    }

    // ==========================================================
    // Order Creation
    // ==========================================================
    private Order createOrder(Cart cart,
                              Address address,
                              PlaceOrderRequest request) {

        Order order = Order.builder()
                .orderNumber(orderNumberGenerator.generate())
                .user(cart.getUser())
                .paymentMethod(request.getPaymentMethod())
                .build();

        copyAddressSnapshot(order, address);

        List<OrderItem> orderItems = createOrderItems(order, cart);

        order.setItems(orderItems);

        BigDecimal subtotal = calculateSubtotal(orderItems);

        order.setSubtotal(subtotal);
        order.setShippingCharge(BigDecimal.ZERO);
        order.setTax(BigDecimal.ZERO);

        // =====================================================
        // Coupon Integration
        // =====================================================

        if (request.getCouponCode() != null &&
                !request.getCouponCode().isBlank()) {

            // Validate coupon
            couponService.validateCoupon(
                    request.getCouponCode(),
                    subtotal
            );

            // Calculate discount
            BigDecimal discount = couponService.calculateDiscount(
                    request.getCouponCode(),
                    subtotal
            );

            // Load coupon entity
            Coupon coupon = couponRepository
                    .findByCodeIgnoreCaseAndEnabledTrueAndDeletedFalse(
                            request.getCouponCode().trim()
                    )
                    .orElseThrow(() ->
                            new CouponNotFoundException(
                                    "Coupon not found."
                            ));

            order.setCoupon(coupon);

            order.setAppliedCouponCode(coupon.getCode());

            order.setDiscount(discount);

        } else {

            order.setDiscount(BigDecimal.ZERO);
        }

        // =====================================================
        // Final Amount
        // =====================================================

        order.setTotalAmount(calculateTotal(order));

        order.setTotalItems(
                orderItems.stream()
                        .mapToInt(OrderItem::getQuantity)
                        .sum()
        );

        return order;
    }

    // ==========================================================
    // Address Snapshot
    // ==========================================================

    private void copyAddressSnapshot(Order order,
                                     Address address) {

        order.setFullName(address.getFullName());
        order.setPhoneNumber(address.getPhoneNumber());

        order.setAddressLine1(address.getAddressLine1());
        order.setAddressLine2(address.getAddressLine2());

        order.setLandmark(address.getLandmark());

        order.setCity(address.getCity());
        order.setState(address.getState());
        order.setPostalCode(address.getPostalCode());

        order.setCountry(address.getCountry());
        order.setCountryCode(address.getCountryCode());
    }

    // ==========================================================
    // Order Items
    // ==========================================================

    private List<OrderItem> createOrderItems(Order order,
                                             Cart cart) {

        return cart.getCartItems()
                .stream()
                .map(cartItem -> buildOrderItem(order, cartItem))
                .toList();
    }

    private OrderItem buildOrderItem(Order order,
                                     CartItem cartItem) {

        Product product = cartItem.getProduct();

        String primaryImage = product.getImages()
                .stream()
                .filter(ProductImage::getPrimaryImage)
                .map(ProductImage::getImageUrl)
                .findFirst()
                .orElse("");

        return OrderItem.builder()
                .order(order)
                .product(product)
                .productName(product.getName())
                .productSku(product.getSku())
                .productImage(primaryImage)
                .price(cartItem.getPriceAtAddition())
                .quantity(cartItem.getQuantity())
                .subtotal(cartItem.getSubtotal())
                .build();
    }

    // ==========================================================
    // Price Calculations
    // ==========================================================

    private BigDecimal calculateSubtotal(List<OrderItem> items) {

        return items.stream()
                .map(OrderItem::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private BigDecimal calculateTotal(Order order) {

        return order.getSubtotal()
                .subtract(order.getDiscount())
                .add(order.getShippingCharge())
                .add(order.getTax());
    }

    // ==========================================================
    // Stock Management
    // ==========================================================

    private void deductStock(Cart cart) {

        for (CartItem cartItem : cart.getCartItems()) {

            Product product = cartItem.getProduct();

            validateStock(product, cartItem.getQuantity());

            product.setStockQuantity(
                    product.getStockQuantity() - cartItem.getQuantity()
            );

            if (product.getStockQuantity() == 0) {
                product.setStatus(ProductStatus.OUT_OF_STOCK);
            }

            productRepository.save(product);
        }
    }

    private void validateStock(Product product,
                               Integer quantity) {

        if (product.getStatus() != ProductStatus.ACTIVE) {
            throw new OrderOperationException(
                    product.getName() + " is not available."
            );
        }

        if (product.getStockQuantity() < quantity) {
            throw new OrderOperationException(
                    "Insufficient stock for product: " + product.getName()
            );
        }
    }

    // ==========================================================
    // Cart Cleanup
    // ==========================================================

    private void clearCart(Cart cart) {

        cart.getCartItems().clear();
        cart.setTotalAmount(BigDecimal.ZERO);

        cartRepository.save(cart);
    }

    // ==========================================================
    // Cancel Order
    // ==========================================================

    @Override
    public OrderResponse cancelOrder(Long orderId) {

        User user = currentUserService.getCurrentUser();

        Order order = orderRepository.findByIdAndUserId(orderId, user.getId())
                .orElseThrow(() ->
                        new OrderNotFoundException("Order not found."));

        if (!canCancel(order)) {
            throw new OrderOperationException(
                    "This order cannot be cancelled."
            );
        }

        order.setOrderStatus(OrderStatus.CANCELLED);
        order.setCancelledAt(LocalDateTime.now());

        restoreStock(order);

        return orderMapper.toOrderResponse(
                orderRepository.save(order)
        );
    }

    // ==========================================================
    // Change Shipping Address
    // ==========================================================

    @Override
    public OrderResponse changeShippingAddress(Long orderId,
                                               Long addressId) {

        User user = currentUserService.getCurrentUser();

        Order order = orderRepository.findByIdAndUserId(orderId, user.getId())
                .orElseThrow(() ->
                        new OrderNotFoundException("Order not found."));

        if (!canChangeAddress(order)) {
            throw new OrderOperationException(
                    "Shipping address can no longer be changed."
            );
        }

        Address address = addressRepository
                .findByIdAndUserId(addressId, user.getId())
                .orElseThrow(() ->
                        new AddressNotFoundException("Address not found."));

        copyAddressSnapshot(order, address);

        return orderMapper.toOrderResponse(
                orderRepository.save(order)
        );
    }

    // ==========================================================
// Update Order Status
// ==========================================================

    @Override
    public OrderResponse updateOrderStatus(
            Long orderId,
            OrderStatus newStatus) {

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() ->
                        new OrderNotFoundException(
                                "Order not found."
                        ));

        OrderStatus currentStatus = order.getOrderStatus();

        // Prevent setting the same status again
        if (currentStatus == newStatus) {
            throw new OrderOperationException(
                    "Order is already in " + newStatus + " status."
            );
        }

        // Validate the requested transition
        validateStatusTransition(
                currentStatus,
                newStatus
        );

        // Update order status
        order.setOrderStatus(newStatus);

        // Update corresponding timestamp
        updateStatusTimestamp(
                order,
                newStatus
        );

        // If order is cancelled by admin,
        // restore the reserved stock.
        if (newStatus == OrderStatus.CANCELLED) {
            restoreStock(order);
        }

        Order savedOrder = orderRepository.save(order);

        return orderMapper.toOrderResponse(savedOrder);
    }


// ==========================================================
// Validate Order Status Transition
// ==========================================================

    private void validateStatusTransition(
            OrderStatus currentStatus,
            OrderStatus newStatus) {

        boolean validTransition = switch (currentStatus) {

            case PLACED ->
                    newStatus == OrderStatus.CONFIRMED
                            || newStatus == OrderStatus.CANCELLED;

            case CONFIRMED ->
                    newStatus == OrderStatus.PACKED
                            || newStatus == OrderStatus.CANCELLED;

            case PACKED ->
                    newStatus == OrderStatus.SHIPPED;

            case SHIPPED ->
                    newStatus == OrderStatus.OUT_FOR_DELIVERY;

            case OUT_FOR_DELIVERY ->
                    newStatus == OrderStatus.DELIVERED;

            case DELIVERED ->
                    newStatus == OrderStatus.RETURNED;

            case RETURNED ->
                    newStatus == OrderStatus.REFUNDED;

            case CANCELLED,
                 REFUNDED ->
                    false;
        };

        if (!validTransition) {

            throw new OrderOperationException(
                    "Invalid order status transition from "
                            + currentStatus
                            + " to "
                            + newStatus
            );
        }
    }


// ==========================================================
// Update Status Timestamp
// ==========================================================

    private void updateStatusTimestamp(
            Order order,
            OrderStatus status) {

        LocalDateTime now = LocalDateTime.now();

        switch (status) {

            case CONFIRMED ->
                    order.setConfirmedAt(now);

            case PACKED ->
                    order.setPackedAt(now);

            case SHIPPED ->
                    order.setShippedAt(now);

            case OUT_FOR_DELIVERY ->
                    order.setOutForDeliveryAt(now);

            case DELIVERED ->
                    order.setDeliveredAt(now);

            case CANCELLED ->
                    order.setCancelledAt(now);

            default -> {
                // No timestamp required
            }
        }
    }


// ==========================================================
// Restore Stock
// ==========================================================

    private void restoreStock(Order order) {

        for (OrderItem item : order.getItems()) {

            Product product = item.getProduct();

            if (product == null) {
                continue;
            }

            product.setStockQuantity(
                    product.getStockQuantity()
                            + item.getQuantity()
            );

            // Bring product back to ACTIVE if stock
            // becomes available again.
            if (product.getStockQuantity() > 0
                    && product.getStatus() == ProductStatus.OUT_OF_STOCK) {

                product.setStatus(ProductStatus.ACTIVE);
            }

            productRepository.save(product);
        }
    }

    // ==========================================================
    // Business Rules
    // ==========================================================

    private boolean canCancel(Order order) {

        return order.getOrderStatus() == OrderStatus.PLACED
                || order.getOrderStatus() == OrderStatus.CONFIRMED;
    }

    private boolean canChangeAddress(Order order) {

        return order.getOrderStatus() == OrderStatus.PLACED
                || order.getOrderStatus() == OrderStatus.CONFIRMED;
    }

    // ==========================================================
    // Admin: Get All Orders
    // ==========================================================

    @Override
    @Transactional(readOnly = true)
    public Page<OrderResponse> getAllOrdersForAdmin(Pageable pageable) {

        return orderRepository
                .findAllByOrderByCreatedAtDesc(pageable)
                .map(orderMapper::toOrderResponse);
    }

    // ==========================================================
    // Admin: Get Order By Id
    // ==========================================================

    @Override
    @Transactional(readOnly = true)
    public OrderResponse getOrderByIdForAdmin(Long orderId) {

        Order order = orderRepository
                .findOrderById(orderId)
                .orElseThrow(() ->
                        new OrderNotFoundException("Order not found."));

        return orderMapper.toOrderResponse(order);
    }

}
