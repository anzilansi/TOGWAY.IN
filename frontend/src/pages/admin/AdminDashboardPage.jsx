import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { orderService } from '../../services/orderService';
import {
  Package,
  Boxes,
  AlertTriangle,
  ShoppingBag,
  Clock,
  ArrowRight,
  TrendingUp,
  PlusCircle,
  ArrowDownCircle,
  ArrowUpCircle,
  CheckCircle,
  IndianRupee,
  Users,
  Percent,
} from 'lucide-react';

export const AdminDashboardPage = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderService.getDashboardSummary()
      .then((data) => setSummary(data))
      .catch((e) => console.error('Failed to load dashboard summary', e))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminLayout>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.4rem', color: 'var(--color-vanilla-cream)' }}>
          Dashboard Overview
        </h1>
        <p style={{ color: 'var(--color-muted-lavender)' }}>
          Real-time snapshot of store metrics, sales revenue, customer orders, active catalog, and inventory.
        </p>
      </div>

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="skeleton" style={{ height: '120px', borderRadius: '8px' }} />
          ))}
        </div>
      ) : (
        <>
          {/* Top Primary Metric Cards (6 cards) */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1.25rem',
            marginBottom: '2rem',
          }}>
            {/* 1. Total Revenue */}
            <div style={{
              backgroundColor: 'var(--color-midnight-indigo)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-sm)',
              padding: '1.4rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--color-muted-lavender)', textTransform: 'uppercase', fontWeight: '700' }}>
                  Total Revenue
                </span>
                <div style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--color-accent-gold)', marginTop: '0.2rem' }}>
                  ₹{Number(summary?.totalRevenue || 0).toLocaleString('en-IN')}
                </div>
                <span style={{ fontSize: '0.78rem', color: 'var(--color-muted-lavender)' }}>
                  {summary?.completedOrdersCount || 0} Confirmed Orders
                </span>
              </div>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '8px',
                backgroundColor: 'rgba(212, 175, 55, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--color-accent-gold)',
              }}>
                <IndianRupee size={22} />
              </div>
            </div>

            {/* 2. Total Orders */}
            <div style={{
              backgroundColor: 'var(--color-midnight-indigo)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-sm)',
              padding: '1.4rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--color-muted-lavender)', textTransform: 'uppercase', fontWeight: '700' }}>
                  Total Orders
                </span>
                <div style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--color-vanilla-cream)', marginTop: '0.2rem' }}>
                  {summary?.totalOrders || (summary?.pendingOrdersCount || 0) + (summary?.completedOrdersCount || 0)}
                </div>
                <Link to="/admin/orders" style={{ fontSize: '0.78rem', color: 'var(--color-accent-gold)', display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                  {summary?.pendingOrdersCount || 0} Pending Confirmation <ArrowRight size={12} />
                </Link>
              </div>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '8px',
                backgroundColor: 'rgba(238, 235, 218, 0.08)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--color-vanilla-cream)',
              }}>
                <ShoppingBag size={22} />
              </div>
            </div>

            {/* 3. Unique Customers */}
            <div style={{
              backgroundColor: 'var(--color-midnight-indigo)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-sm)',
              padding: '1.4rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--color-muted-lavender)', textTransform: 'uppercase', fontWeight: '700' }}>
                  Shopper Accounts
                </span>
                <div style={{ fontSize: '1.8rem', fontWeight: '800', color: '#60A5FA', marginTop: '0.2rem' }}>
                  {summary?.totalCustomers || 1}
                </div>
                <span style={{ fontSize: '0.78rem', color: 'var(--color-muted-lavender)' }}>
                  Active WhatsApp Shoppers
                </span>
              </div>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '8px',
                backgroundColor: 'rgba(96, 165, 250, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#60A5FA',
              }}>
                <Users size={22} />
              </div>
            </div>

            {/* 4. Active Catalog Products */}
            <div style={{
              backgroundColor: 'var(--color-midnight-indigo)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-sm)',
              padding: '1.4rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--color-muted-lavender)', textTransform: 'uppercase', fontWeight: '700' }}>
                  Catalog Styles
                </span>
                <div style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--color-vanilla-cream)', marginTop: '0.2rem' }}>
                  {summary?.totalProducts || 0}
                </div>
                <Link to="/admin/products" style={{ fontSize: '0.78rem', color: 'var(--color-accent-gold)', display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                  Manage Catalog <ArrowRight size={12} />
                </Link>
              </div>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '8px',
                backgroundColor: 'rgba(238, 235, 218, 0.08)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--color-vanilla-cream)',
              }}>
                <Package size={22} />
              </div>
            </div>

            {/* 5. Available Stock Units */}
            <div style={{
              backgroundColor: 'var(--color-midnight-indigo)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-sm)',
              padding: '1.4rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--color-muted-lavender)', textTransform: 'uppercase', fontWeight: '700' }}>
                  Inventory Units
                </span>
                <div style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--color-success)', marginTop: '0.2rem' }}>
                  {summary?.totalAvailableStock || 0}
                </div>
                <span style={{ fontSize: '0.78rem', color: 'var(--color-muted-lavender)' }}>
                  Total In-Stock Units
                </span>
              </div>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '8px',
                backgroundColor: 'var(--color-success-bg)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--color-success)',
              }}>
                <Boxes size={22} />
              </div>
            </div>

            {/* 6. Stock Alerts */}
            <div style={{
              backgroundColor: 'var(--color-midnight-indigo)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-sm)',
              padding: '1.4rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--color-muted-lavender)', textTransform: 'uppercase', fontWeight: '700' }}>
                  Stock Alerts
                </span>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginTop: '0.2rem' }}>
                  <span style={{ fontSize: '1.8rem', fontWeight: '800', color: 'var(--color-warning)' }}>
                    {summary?.lowStockCount || 0}
                  </span>
                  <span style={{ fontSize: '0.85rem', color: 'var(--color-muted-lavender)' }}>low /</span>
                  <span style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--color-danger)' }}>
                    {summary?.outOfStockCount || 0}
                  </span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--color-muted-lavender)' }}>out</span>
                </div>
                <Link to="/admin/inventory" style={{ fontSize: '0.78rem', color: 'var(--color-warning)', display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                  Restock Needed <ArrowRight size={12} />
                </Link>
              </div>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '8px',
                backgroundColor: 'var(--color-warning-bg)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--color-warning)',
              }}>
                <AlertTriangle size={22} />
              </div>
            </div>
          </div>

          {/* Quick Actions Bar */}
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '1rem',
            marginBottom: '2.5rem',
            backgroundColor: 'var(--color-soft-indigo)',
            padding: '1.25rem 1.5rem',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-light)',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
            <span style={{ fontWeight: '700', color: 'var(--color-vanilla-cream)', fontSize: '0.95rem' }}>
              Quick Store Management Actions:
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              <Link to="/admin/products" className="btn btn-primary" style={{ padding: '0.65rem 1.25rem', fontSize: '0.85rem' }}>
                <PlusCircle size={16} /> Add Product
              </Link>
              <Link to="/admin/inventory" className="btn btn-secondary" style={{ padding: '0.65rem 1.25rem', fontSize: '0.85rem' }}>
                <ArrowDownCircle size={16} /> Stock Inward
              </Link>
              <Link to="/admin/discounts" className="btn btn-secondary" style={{ padding: '0.65rem 1.25rem', fontSize: '0.85rem' }}>
                <Percent size={16} /> Discount Coupons
              </Link>
              <Link to="/admin/orders" className="btn btn-dark" style={{ padding: '0.65rem 1.25rem', fontSize: '0.85rem' }}>
                <ShoppingBag size={16} /> Orders ({summary?.pendingOrdersCount || 0} Pending)
              </Link>
            </div>
          </div>

          {/* Two-Column Activity Feeds */}
          <div className="admin-dashboard-panels" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))',
            gap: '2rem',
          }}>
            {/* Left: Recent Orders */}
            <div style={{
              backgroundColor: 'var(--color-midnight-indigo)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-sm)',
              padding: '1.5rem',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <h3 style={{ fontSize: '1.15rem', color: 'var(--color-vanilla-cream)' }}>
                  Recent Orders
                </h3>
                <Link to="/admin/orders" style={{ fontSize: '0.82rem', color: 'var(--color-accent-gold)' }}>
                  View All Orders
                </Link>
              </div>

              {!summary?.recentOrders || summary.recentOrders.length === 0 ? (
                <p style={{ color: 'var(--color-muted-lavender)', fontSize: '0.9rem', padding: '1.5rem 0', textAlign: 'center' }}>
                  No orders recorded yet. Orders placed on website or WhatsApp will appear here.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  {summary.recentOrders.map((ord) => (
                    <div
                      key={ord.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0.85rem 1rem',
                        backgroundColor: 'var(--color-dark-indigo)',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: '700', color: 'var(--color-vanilla-cream)', fontSize: '0.92rem' }}>
                          {ord.orderReference}
                        </div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--color-muted-lavender)' }}>
                          {ord.customerName || 'Guest'} • {ord.items?.length || 0} items
                        </div>
                      </div>

                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontWeight: '700', color: 'var(--color-vanilla-cream)', fontSize: '0.95rem' }}>
                          ₹{ord.totalAmount}
                        </div>
                        <span className="badge" style={{
                          backgroundColor: ord.orderStatus === 'CONFIRMED' ? 'var(--color-success-bg)' : 'var(--color-warning-bg)',
                          color: ord.orderStatus === 'CONFIRMED' ? 'var(--color-success)' : 'var(--color-warning)',
                          fontSize: '0.7rem',
                        }}>
                          {ord.orderStatus}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right: Inventory Transaction History */}
            <div style={{
              backgroundColor: 'var(--color-midnight-indigo)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-sm)',
              padding: '1.5rem',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <h3 style={{ fontSize: '1.15rem', color: 'var(--color-vanilla-cream)' }}>
                  Inventory Audit Feed
                </h3>
                <Link to="/admin/inventory" style={{ fontSize: '0.82rem', color: 'var(--color-accent-gold)' }}>
                  Full History
                </Link>
              </div>

              {!summary?.recentInventoryTransactions || summary.recentInventoryTransactions.length === 0 ? (
                <p style={{ color: 'var(--color-muted-lavender)', fontSize: '0.9rem', padding: '1.5rem 0', textAlign: 'center' }}>
                  No inventory transactions recorded yet.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  {summary.recentInventoryTransactions.map((tx) => {
                    const isIncrease = tx.transactionType === 'STOCK_IN' || tx.transactionType === 'ORDER_CANCELLED_RESTORE';
                    return (
                      <div
                        key={tx.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '0.85rem 1rem',
                          backgroundColor: 'var(--color-dark-indigo)',
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--border-subtle)',
                        }}
                      >
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span style={{
                              fontWeight: '700',
                              fontSize: '0.88rem',
                              color: isIncrease ? 'var(--color-success)' : 'var(--color-danger)',
                            }}>
                              {isIncrease ? `+${tx.quantity}` : `-${tx.quantity}`}
                            </span>
                            <span style={{ fontWeight: '600', color: 'var(--color-vanilla-cream)', fontSize: '0.88rem' }}>
                              {tx.variant?.sku || 'Variant'}
                            </span>
                          </div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--color-muted-lavender)', marginTop: '2px' }}>
                            {tx.reason || tx.transactionType}
                          </div>
                        </div>

                        <div style={{ textAlign: 'right', fontSize: '0.82rem' }}>
                          <div style={{ color: 'var(--color-vanilla-cream)', fontWeight: '600' }}>
                            {tx.previousStock} → {tx.newStock}
                          </div>
                          <span style={{ color: 'var(--color-muted-lavender)', fontSize: '0.72rem' }}>
                            by {tx.createdBy}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </AdminLayout>
  );
};
