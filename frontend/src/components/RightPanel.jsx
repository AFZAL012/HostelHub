import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

const RightPanel = () => {
  const { user } = useAuth();
  const isAdmin = ['admin', 'warden'].includes(user?.role);
  return (
    <div className="w-[16%] hidden lg:block master-layout-bg border-l border-gray-100/10 h-screen sticky top-0 px-5 py-6 overflow-y-auto">
      <h3 className="text-sm font-semibold text-gray-900 mb-4 px-1">Activity Stream</h3>
      
      <div className="space-y-6">
        
        {/* Pending Approvals - Admin Only */}
        {isAdmin && (
          <section>
            <div className="flex items-center justify-between mb-3 px-1">
              <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider">Pending Approvals</h4>
              <span className="bg-violet-100 text-violet-700 text-xs font-bold px-2 py-0.5 rounded-full">3</span>
            </div>
            <div className="space-y-3">
              {[
                { name: 'John Doe', type: 'Medical Leave', duration: '3 days' },
                { name: 'Jane Smith', type: 'Home Visit', duration: '5 days' },
              ].map((item, i) => (
                <motion.div 
                  whileHover={{ scale: 1.02 }}
                  key={i} 
                  className="bg-card p-3 rounded-xl border border-gray-100/50 shadow-sm cursor-pointer hover:border-violet-200 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
                      <span className="text-orange-700 text-xs font-bold">LR</span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{item.name}</p>
                      <p className="text-xs text-gray-500">{item.type} • {item.duration}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>
        )}

        {/* Recent Check-ins */}
        <section>
          <div className="flex items-center justify-between mb-3 px-1">
            <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider">Recent Check-ins</h4>
          </div>
          <div className="space-y-2">
            {[
              { name: 'Ali Khan', time: '2 min ago', type: 'Entry' },
              { name: 'Sara Ahmed', time: '15 min ago', type: 'Exit' },
              { name: 'Ravi Patel', time: '32 min ago', type: 'Entry' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-gray-100 transition-colors">
                <div className={`w-2 h-2 rounded-full ${item.type === 'Entry' ? 'bg-green-500' : 'bg-red-400'}`}></div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-800 truncate">{item.name}</p>
                </div>
                <span className="text-xs text-gray-400">{item.time}</span>
              </div>
            ))}
          </div>
        </section>

        {/* System Alerts */}
        <section>
          <div className="flex items-center justify-between mb-3 px-1">
            <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider">System Alerts</h4>
          </div>
          <div className="space-y-3">
            <div className="bg-red-50 p-3 rounded-xl border border-red-100">
              <p className="text-sm font-medium text-red-900">Room 302 Maintenance</p>
              <p className="text-xs text-red-700 mt-1">Plumbing issue reported 2hrs ago</p>
            </div>
            <div className="bg-green-50 p-3 rounded-xl border border-green-100">
              <p className="text-sm font-medium text-green-900">Payment Processed</p>
              <p className="text-xs text-green-700 mt-1">Batch 4 processed successfully</p>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
};

export default RightPanel;
