import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  createAdminProduct,
  deleteAdminProduct,
  getAdminChatConversations,
  getAdminChatMessages,
  getAdminDashboard,
  getAdminOrders,
  getAdminProducts,
  sendAdminChatReply,
  updateAdminProduct
} from "../api";
import { useAuth } from "../context/AuthContext";

const emptyProductForm = {
  name: "",
  brand: "",
  image: "",
  price: "",
  stock: "0",
  rating: "4.2",
  featured: false,
  description: "",
  category: "smartphone",
  accessoryType: "",
  featuresText: "",
  model: "",
  ram: "",
  storage: "",
  camera: "",
  battery: "",
  display: "",
  processor: ""
};

function AdminDashboardPage() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [activeView, setActiveView] = useState("dashboard");
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState("");
  const [activeMessages, setActiveMessages] = useState([]);
  const [replyText, setReplyText] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState("");
  const [form, setForm] = useState(emptyProductForm);
  const [stockDrafts, setStockDrafts] = useState({});
  const [canPlayAudio, setCanPlayAudio] = useState(false);
  const previousUnreadCountRef = useRef(0);
  const baseTitleRef = useRef("");

  const loadData = async () => {
    try {
      const [dashboardData, productData, orderData] = await Promise.all([
        getAdminDashboard(),
        getAdminProducts(),
        getAdminOrders()
      ]);

      setStats(dashboardData);
      setProducts(productData);
      setOrders(orderData);
      setStockDrafts(
        productData.reduce((acc, item) => {
          acc[item.id] = String(item.stock ?? 0);
          return acc;
        }, {})
      );
      setError("");
    } catch (loadError) {
      setError(loadError.message);
    }
  };

  const loadConversations = async (selectedConversationId) => {
    try {
      setChatLoading(true);
      const rows = await getAdminChatConversations();
      setConversations(rows);

      const unreadCount = rows.reduce((sum, item) => sum + Number(item.unreadCount || 0), 0);
      if (canPlayAudio && unreadCount > previousUnreadCountRef.current) {
        playNotificationTone();
      }
      previousUnreadCountRef.current = unreadCount;

      const nextActiveId =
        selectedConversationId ||
        activeConversationId ||
        (rows.length > 0 ? rows[0].id : "");

      if (nextActiveId) {
        setActiveConversationId(nextActiveId);
        const messages = await getAdminChatMessages(nextActiveId);
        setActiveMessages(messages);
      } else {
        setActiveConversationId("");
        setActiveMessages([]);
      }

      setError("");
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setChatLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (activeView !== "chat") return undefined;

    let cancelled = false;

    const refreshChat = async () => {
      if (cancelled) return;
      await loadConversations(activeConversationId);
    };

    refreshChat();
    const timer = setInterval(refreshChat, 3000);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [activeView, activeConversationId]);

  const onSubmitProduct = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    const parsedFeatures = form.featuresText
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    const payload = {
      name: form.name,
      brand: form.brand,
      image: form.image,
      price: Number(form.price),
      stock: Number(form.stock),
      rating: Number(form.rating),
      featured: Boolean(form.featured),
      description: form.description,
      category: form.category,
      accessoryType: form.category === "accessory" ? form.accessoryType : "",
      features: parsedFeatures,
      specifications: {
        model: form.model,
        ram: form.ram,
        storage: form.storage,
        camera: form.camera,
        battery: form.battery,
        display: form.display,
        processor: form.processor
      }
    };

    try {
      if (editingId) {
        await updateAdminProduct(editingId, payload);
      } else {
        await createAdminProduct(payload);
      }

      setEditingId("");
      setForm(emptyProductForm);
      await loadData();
      setActiveView("dashboard");
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSaving(false);
    }
  };

  const onEditProduct = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name || "",
      brand: product.brand || "",
      image: product.image || "",
      price: String(product.price ?? ""),
      stock: String(product.stock ?? 0),
      rating: String(product.rating ?? 4.2),
      featured: Boolean(product.featured),
      description: product.description || "",
      category: product.category || "smartphone",
      accessoryType: product.accessoryType || "",
      featuresText: (product.features || []).join(", "),
      model: product.specifications?.model || "",
      ram: product.specifications?.ram || "",
      storage: product.specifications?.storage || "",
      camera: product.specifications?.camera || "",
      battery: product.specifications?.battery || "",
      display: product.specifications?.display || "",
      processor: product.specifications?.processor || ""
    });
    setActiveView("add-product");
  };

  const onQuickStockSave = async (productId) => {
    setError("");
    const draftValue = stockDrafts[productId];
    const nextStock = Number(draftValue);

    if (!Number.isFinite(nextStock) || nextStock < 0) {
      setError("Stock must be a valid non-negative number.");
      return;
    }

    try {
      await updateAdminProduct(productId, { stock: nextStock });
      await loadData();
    } catch (updateError) {
      setError(updateError.message);
    }
  };

  const onDeleteProduct = async (id) => {
    try {
      await deleteAdminProduct(id);
      await loadData();
    } catch (deleteError) {
      setError(deleteError.message);
    }
  };

  const onSelectConversation = async (conversationId) => {
    try {
      setActiveConversationId(conversationId);
      const messages = await getAdminChatMessages(conversationId);
      setActiveMessages(messages);
      await loadConversations(conversationId);
    } catch (loadError) {
      setError(loadError.message);
    }
  };

  const onSendReply = async (event) => {
    event.preventDefault();

    if (!activeConversationId || !replyText.trim()) {
      return;
    }

    try {
      await sendAdminChatReply(activeConversationId, replyText.trim());
      setReplyText("");
      await onSelectConversation(activeConversationId);
    } catch (sendError) {
      setError(sendError.message);
    }
  };

  const orderRows = useMemo(
    () =>
      orders.flatMap((order) =>
        order.items.map((item) => ({
          id: `${order.id}-${item.productId}`,
          customerName: order.customer?.name || "N/A",
          productName: item.name,
          quantity: item.quantity,
          price: item.unitPrice,
          orderDate: order.createdAt
        }))
      ),
    [orders]
  );

  const activeConversation = useMemo(
    () => conversations.find((entry) => entry.id === activeConversationId) || null,
    [conversations, activeConversationId]
  );

  const totalUnreadCount = useMemo(
    () => conversations.reduce((sum, item) => sum + Number(item.unreadCount || 0), 0),
    [conversations]
  );

  useEffect(() => {
    baseTitleRef.current = document.title;

    return () => {
      document.title = baseTitleRef.current;
    };
  }, []);

  useEffect(() => {
    if (!baseTitleRef.current) return;

    if (totalUnreadCount > 0) {
      document.title = `(${totalUnreadCount}) Admin Inbox - ${baseTitleRef.current}`;
      return;
    }

    document.title = baseTitleRef.current;
  }, [totalUnreadCount]);

  const onLogout = () => {
    logout();
    navigate("/admin/login", { replace: true });
  };

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <h2>Admin Panel</h2>
        <button
          type="button"
          className={activeView === "dashboard" ? "admin-nav-btn active" : "admin-nav-btn"}
          onClick={() => setActiveView("dashboard")}
        >
          Dashboard
        </button>
        <button
          type="button"
          className={activeView === "add-product" ? "admin-nav-btn active" : "admin-nav-btn"}
          onClick={() => setActiveView("add-product")}
        >
          Add Product
        </button>
        <button
          type="button"
          className={activeView === "orders" ? "admin-nav-btn active" : "admin-nav-btn"}
          onClick={() => setActiveView("orders")}
        >
          Orders
        </button>
        <button
          type="button"
          className={activeView === "chat" ? "admin-nav-btn active" : "admin-nav-btn"}
          onClick={() => {
            setCanPlayAudio(true);
            setActiveView("chat");
          }}
        >
          Chat Inbox
          {totalUnreadCount > 0 && <span className="admin-unread-badge">{totalUnreadCount}</span>}
        </button>
        <button type="button" className="admin-nav-btn" onClick={onLogout}>
          Logout
        </button>
      </aside>

      <section className="admin-content">
        <h1>Admin Dashboard</h1>
        {error && <p className="error">{error}</p>}

        {activeView === "dashboard" && (
          <>
            <div className="admin-stat-grid">
              <article className="admin-stat-card">
                <h3>Total Products</h3>
                <p>{stats?.totalProducts ?? 0}</p>
              </article>
              <article className="admin-stat-card">
                <h3>Total Orders</h3>
                <p>{stats?.totalOrders ?? 0}</p>
              </article>
            </div>

            <h2>Product Management</h2>
            <div className="admin-product-list">
              {products.map((product) => (
                <article key={product.id} className="admin-product-card">
                  <div>
                    <p>
                      <strong>{product.name}</strong>
                    </p>
                    <p className="muted">
                      {product.brand} | {product.category}
                    </p>
                    <p>NPR {Number(product.price || 0).toLocaleString()}</p>
                    <p>Stock: {Number(product.stock || 0)}</p>
                  </div>
                  <div className="row-gap admin-product-actions">
                    <input
                      className="admin-stock-input"
                      type="number"
                      min="0"
                      value={stockDrafts[product.id] ?? "0"}
                      onChange={(event) =>
                        setStockDrafts({
                          ...stockDrafts,
                          [product.id]: event.target.value
                        })
                      }
                      aria-label={`Stock for ${product.name}`}
                    />
                    <button type="button" onClick={() => onQuickStockSave(product.id)}>
                      Update Stock
                    </button>
                    <button type="button" onClick={() => onEditProduct(product)}>
                      Edit
                    </button>
                    <button type="button" onClick={() => onDeleteProduct(product.id)}>
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}

        {activeView === "add-product" && (
          <>
            <h2>{editingId ? "Edit Product" : "Add Product"}</h2>
            <form className="checkout-form admin-product-form" onSubmit={onSubmitProduct}>
              <input
                type="text"
                placeholder="Product name"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                required
              />
              <input
                type="text"
                placeholder="Brand"
                value={form.brand}
                onChange={(event) => setForm({ ...form, brand: event.target.value })}
                required
              />
              <input
                type="url"
                placeholder="Product image URL"
                value={form.image}
                onChange={(event) => setForm({ ...form, image: event.target.value })}
                required
              />
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="Price"
                value={form.price}
                onChange={(event) => setForm({ ...form, price: event.target.value })}
                required
              />
              <input
                type="number"
                min="0"
                step="1"
                placeholder="Stock"
                value={form.stock}
                onChange={(event) => setForm({ ...form, stock: event.target.value })}
                required
              />
              <input
                type="number"
                min="0"
                max="5"
                step="0.1"
                placeholder="Rating (0 to 5)"
                value={form.rating}
                onChange={(event) => setForm({ ...form, rating: event.target.value })}
              />
              <textarea
                placeholder="Description"
                rows="4"
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
                required
              />
              <select
                value={form.category}
                onChange={(event) => setForm({ ...form, category: event.target.value })}
              >
                <option value="smartphone">Smartphone</option>
                <option value="accessory">Accessory</option>
                <option value="wearable">Wearable</option>
              </select>
              {form.category === "accessory" && (
                <select
                  value={form.accessoryType}
                  onChange={(event) => setForm({ ...form, accessoryType: event.target.value })}
                >
                  <option value="">Select Accessory Type</option>
                  <option value="charger">Charger</option>
                  <option value="earphones">Earphones</option>
                  <option value="smartwatch">Smartwatch</option>
                  <option value="phone-accessory">Phone Accessory</option>
                </select>
              )}
              <input
                type="text"
                placeholder="Features (comma separated)"
                value={form.featuresText}
                onChange={(event) => setForm({ ...form, featuresText: event.target.value })}
              />

              <fieldset>
                <legend>Specifications</legend>
                <input
                  type="text"
                  placeholder="Model"
                  value={form.model}
                  onChange={(event) => setForm({ ...form, model: event.target.value })}
                />
                <input
                  type="text"
                  placeholder="RAM"
                  value={form.ram}
                  onChange={(event) => setForm({ ...form, ram: event.target.value })}
                />
                <input
                  type="text"
                  placeholder="Storage"
                  value={form.storage}
                  onChange={(event) => setForm({ ...form, storage: event.target.value })}
                />
                <input
                  type="text"
                  placeholder="Camera"
                  value={form.camera}
                  onChange={(event) => setForm({ ...form, camera: event.target.value })}
                />
                <input
                  type="text"
                  placeholder="Battery"
                  value={form.battery}
                  onChange={(event) => setForm({ ...form, battery: event.target.value })}
                />
                <input
                  type="text"
                  placeholder="Display"
                  value={form.display}
                  onChange={(event) => setForm({ ...form, display: event.target.value })}
                />
                <input
                  type="text"
                  placeholder="Processor"
                  value={form.processor}
                  onChange={(event) => setForm({ ...form, processor: event.target.value })}
                />
              </fieldset>

              <label>
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(event) => setForm({ ...form, featured: event.target.checked })}
                />{" "}
                Mark as featured product
              </label>

              <div className="row-gap">
                <button type="submit" disabled={saving}>
                  {saving ? "Saving..." : editingId ? "Update Product" : "Add Product"}
                </button>
                {editingId && (
                  <button
                    type="button"
                    className="ghost-btn"
                    onClick={() => {
                      setEditingId("");
                      setForm(emptyProductForm);
                    }}
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </>
        )}

        {activeView === "orders" && (
          <>
            <h2>Customer Orders</h2>
            <div className="admin-table-wrap">
              <table className="admin-orders-table">
                <thead>
                  <tr>
                    <th>Customer name</th>
                    <th>Product name</th>
                    <th>Quantity</th>
                    <th>Price</th>
                    <th>Order date</th>
                  </tr>
                </thead>
                <tbody>
                  {orderRows.map((row) => (
                    <tr key={row.id}>
                      <td>{row.customerName}</td>
                      <td>{row.productName}</td>
                      <td>{row.quantity}</td>
                      <td>NPR {Number(row.price || 0).toLocaleString()}</td>
                      <td>{new Date(row.orderDate).toLocaleString()}</td>
                    </tr>
                  ))}
                  {orderRows.length === 0 && (
                    <tr>
                      <td colSpan="5">No orders yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}

        {activeView === "chat" && (
          <>
            <div className="row-between">
              <h2>Admin Chat Inbox</h2>
              <button type="button" className="ghost-btn" onClick={() => loadConversations(activeConversationId)}>
                Refresh
              </button>
            </div>

            <div className="admin-chat-layout">
              <aside className="admin-chat-conversations">
                {conversations.map((conversation) => (
                  <button
                    type="button"
                    key={conversation.id}
                    className={
                      activeConversationId === conversation.id
                        ? "admin-chat-conversation active"
                        : "admin-chat-conversation"
                    }
                    onClick={() => onSelectConversation(conversation.id)}
                  >
                    <p>
                      <strong>{conversation.customerName}</strong>
                    </p>
                    <p className="muted admin-chat-last-message">{conversation.lastMessage || "No messages yet"}</p>
                    {conversation.unreadCount > 0 ? (
                      <p className="muted">
                        <span className="admin-unread-badge">{conversation.unreadCount}</span>
                      </p>
                    ) : (
                      <p className="muted">No unread</p>
                    )}
                  </button>
                ))}
                {conversations.length === 0 && <p className="muted">No customer messages yet.</p>}
              </aside>

              <section className="admin-chat-thread">
                {activeConversation ? (
                  <>
                    <header className="admin-chat-thread-head">
                      <h3>{activeConversation.customerName}</h3>
                      <p className="muted">{activeConversation.customerEmail || "Email unavailable"}</p>
                    </header>

                    <div className="admin-chat-messages">
                      {activeMessages.map((message) => (
                        <article
                          key={message.id}
                          className={
                            message.sender === "admin"
                              ? "chat-bubble chat-bubble-admin"
                              : "chat-bubble chat-bubble-customer"
                          }
                        >
                          <p>{message.text}</p>
                          <time>{new Date(message.createdAt).toLocaleString()}</time>
                        </article>
                      ))}
                      {activeMessages.length === 0 && (
                        <p className="muted">No messages in this conversation yet.</p>
                      )}
                    </div>

                    <form className="admin-chat-reply" onSubmit={onSendReply}>
                      <input
                        type="text"
                        placeholder="Type your reply..."
                        value={replyText}
                        onChange={(event) => setReplyText(event.target.value)}
                      />
                      <button type="submit">Reply</button>
                    </form>
                  </>
                ) : (
                  <p className="muted">Select a conversation to view messages.</p>
                )}
              </section>
            </div>

            {chatLoading && <p className="muted">Updating inbox...</p>}
          </>
        )}
      </section>
    </div>
  );
}

function playNotificationTone() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const context = new AudioCtx();
    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.type = "triangle";
    oscillator.frequency.value = 740;
    gain.gain.value = 0.05;

    oscillator.connect(gain);
    gain.connect(context.destination);

    oscillator.start();
    oscillator.stop(context.currentTime + 0.14);
  } catch (_error) {
    // Ignore audio errors when browser blocks autoplay.
  }
}

export default AdminDashboardPage;
