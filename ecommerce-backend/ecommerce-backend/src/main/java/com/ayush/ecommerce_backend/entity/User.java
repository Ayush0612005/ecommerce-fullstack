package com.ayush.ecommerce_backend.entity;

import com.ayush.ecommerce_backend.entity.base.BaseEntity;
import com.ayush.ecommerce_backend.enums.Role;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.ArrayList;
import java.util.Collection;
import java.util.List;

@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User extends BaseEntity implements UserDetails {

    // =====================================================
    // Basic Information
    // =====================================================

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String password;

    /*
     * Phone number is optional during registration.
     *
     * The frontend currently sends:
     * name + email + password
     *
     * Therefore this field must allow NULL.
     */
    @Column(name = "phone_number", nullable = true)
    private String phoneNumber;

    // =====================================================
    // Role
    // =====================================================

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role;

    // =====================================================
    // Addresses
    // =====================================================

    @OneToMany(
            mappedBy = "user",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    @Builder.Default
    private List<Address> addresses = new ArrayList<>();

    // =====================================================
    // Cart
    // =====================================================

    @OneToOne(
            mappedBy = "user",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    private Cart cart;

    // =====================================================
    // Wishlist
    // =====================================================

    @OneToMany(
            mappedBy = "user",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    @Builder.Default
    private List<Wishlist> wishlistItems = new ArrayList<>();

    // =====================================================
    // Reviews
    // =====================================================

    @OneToMany(
            mappedBy = "user",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    @Builder.Default
    private List<Review> reviews = new ArrayList<>();

    // =====================================================
    // Coupon Usage
    // =====================================================

    @OneToMany(
            mappedBy = "user",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    @Builder.Default
    private List<CouponUsage> couponUsages = new ArrayList<>();

    // =====================================================
    // Spring Security
    // =====================================================

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {

        return List.of(
                new SimpleGrantedAuthority(
                        "ROLE_" + role.name()
                )
        );
    }

    @Override
    public String getUsername() {
        return email;
    }
}
