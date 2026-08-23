import React from 'react';
import { CheckCircle2, Clock, PackageCheck, Truck, Home } from 'lucide-react';

export const OrderTracker = ({ orderNumber, currentStatus, steps, createdAt }) => {
  const defaultSteps = [
    { key: 'placed', label: 'Order Placed', desc: 'Order received by farm dispatch' },
    { key: 'confirmed', label: 'Confirmed', desc: 'Farmers confirmed fresh items' },
    { key: 'packed', label: 'Packed', desc: 'Items packed in eco-crates' },
    { key: 'out_for_delivery', label: 'Out for Delivery', desc: 'Executive on the way' },
    { key: 'delivered', label: 'Delivered', desc: 'Delivered to your doorstep' }
  ];

  const statusList = steps || defaultSteps;

  const getStepIndex = (status) => {
    switch (status) {
      case 'placed': return 0;
      case 'confirmed': return 1;
      case 'packed': return 2;
      case 'out_for_delivery': return 3;
      case 'delivered': return 4;
      default: return 0;
    }
  };

  const currentIndex = getStepIndex(currentStatus);
  const progressPercent = (currentIndex / (statusList.length - 1)) * 90;

  return (
    <div className="tracker-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: '1rem' }}>
        <div>
          <span style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 700 }}>
            Live Order Tracking
          </span>
          <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#1e293b' }}>
            {orderNumber || 'Order Progress'}
          </h3>
        </div>

        <div style={{ background: '#e8f5e9', color: '#2e7d32', padding: '0.4rem 1rem', borderRadius: '20px', fontWeight: 800, fontSize: '0.85rem' }}>
          Status: {currentStatus?.toUpperCase().replace(/_/g, ' ')}
        </div>
      </div>

      <div className="tracker-timeline">
        <div className="tracker-progress-line" style={{ width: `${progressPercent}%` }}></div>

        {statusList.map((step, idx) => {
          const isDone = idx <= currentIndex;
          const isCurrent = idx === currentIndex;

          return (
            <div key={step.key} className={`tracker-step ${isDone ? 'completed' : ''} ${isCurrent ? 'active' : ''}`}>
              <div className="tracker-circle">
                {isDone ? <CheckCircle2 size={20} /> : idx + 1}
              </div>
              <div>
                <div className="tracker-title">{step.label}</div>
                <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.2rem' }}>
                  {step.desc}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
