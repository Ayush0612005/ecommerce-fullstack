import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";


export default function AccountPage() {

  const navigate = useNavigate();

  const {
    user,
    isCustomer,
    isAdmin,
    logout,
  } = useAuth();


  // =====================================================
  // LOGOUT
  // =====================================================

  const handleLogout = () => {

    logout();

    navigate("/login", {
      replace: true,
    });
  };


  // =====================================================
  // SAFETY CHECK
  // =====================================================

  if (!user) {

    return (
      <main className="container">

        <h1>
          Account
        </h1>

        <p>
          Please sign in to view your account.
        </p>

        <Link to="/login">
          Sign in
        </Link>

      </main>
    );
  }


  // =====================================================
  // ACCOUNT PAGE
  // =====================================================

  return (

    <main
      className="container"
      style={{
        paddingTop: "40px",
        paddingBottom: "80px",
      }}
    >

      {/* =================================================
          HEADER
      ================================================= */}

      <div
        style={{
          marginBottom: "40px",
        }}
      >

        <p
          style={{
            fontSize: "13px",
            letterSpacing: "2px",
            textTransform: "uppercase",
            color: "#777",
            marginBottom: "8px",
          }}
        >
          My Account
        </p>

        <h1>
          Welcome, {user.name}
        </h1>

        <p>
          Manage your account and shopping activity.
        </p>

      </div>


      {/* =================================================
          PROFILE
      ================================================= */}

      <section
        style={{
          border: "1px solid #ddd",
          padding: "30px",
          marginBottom: "25px",
        }}
      >

        <h2>
          Profile information
        </h2>


        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(2, minmax(0, 1fr))",
            gap: "25px",
            marginTop: "25px",
          }}
        >

          {/* NAME */}

          <div>

            <p
              style={{
                fontSize: "13px",
                color: "#777",
                marginBottom: "5px",
              }}
            >
              Name
            </p>

            <strong>
              {user.name}
            </strong>

          </div>


          {/* EMAIL */}

          <div>

            <p
              style={{
                fontSize: "13px",
                color: "#777",
                marginBottom: "5px",
              }}
            >
              Email
            </p>

            <strong>
              {user.email}
            </strong>

          </div>


          {/* USER ID */}

          <div>

            <p
              style={{
                fontSize: "13px",
                color: "#777",
                marginBottom: "5px",
              }}
            >
              User ID
            </p>

            <strong>
              #{user.userId}
            </strong>

          </div>


          {/* ROLE */}

          <div>

            <p
              style={{
                fontSize: "13px",
                color: "#777",
                marginBottom: "5px",
              }}
            >
              Account type
            </p>

            <strong>
              {user.role}
            </strong>

          </div>

        </div>

      </section>


      {/* =================================================
          QUICK ACTIONS
      ================================================= */}

      <section>

        <h2>
          Quick actions
        </h2>


        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "15px",
            marginTop: "20px",
          }}
        >

          {/* ORDERS */}

          <Link
            to="/orders"
            style={{
              border: "1px solid #ddd",
              padding: "25px",
              textDecoration: "none",
            }}
          >

            <h3>
              My Orders
            </h3>

            <p>
              View your orders and track their status.
            </p>

          </Link>


          {/* ADDRESSES */}

          <Link
            to="/addresses"
            style={{
              border: "1px solid #ddd",
              padding: "25px",
              textDecoration: "none",
            }}
          >

            <h3>
              My Addresses
            </h3>

            <p>
              Manage your saved delivery addresses.
            </p>

          </Link>


          {/* SHOP */}

          <Link
            to="/products"
            style={{
              border: "1px solid #ddd",
              padding: "25px",
              textDecoration: "none",
            }}
          >

            <h3>
              Continue Shopping
            </h3>

            <p>
              Browse products and discover something new.
            </p>

          </Link>


          {/* ADMIN */}

          {isAdmin && (

            <Link
              to="/admin"
              style={{
                border: "1px solid #ddd",
                padding: "25px",
                textDecoration: "none",
              }}
            >

              <h3>
                Admin Dashboard
              </h3>

              <p>
                Manage products, orders and store data.
              </p>

            </Link>

          )}

        </div>

      </section>


      {/* =================================================
          ACCOUNT STATUS
      ================================================= */}

      <section
        style={{
          marginTop: "40px",
          padding: "25px",
          border: "1px solid #ddd",
        }}
      >

        <p
          style={{
            margin: 0,
          }}
        >

          Signed in as{" "}

          <strong>
            {user.email}
          </strong>

          {" · "}

          {isCustomer
            ? "Customer"
            : isAdmin
            ? "Administrator"
            : user.role}

        </p>

      </section>


      {/* =================================================
          LOGOUT
      ================================================= */}

      <div
        style={{
          marginTop: "30px",
        }}
      >

        <button
          type="button"
          onClick={handleLogout}
        >
          Sign out
        </button>

      </div>

    </main>
  );
}