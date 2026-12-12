import { motion } from 'framer-motion';

export default function EmptyState({ icon, title, text, action }) {
  return (
    <motion.div className="empty" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>
      <div className="empty-icon">{icon}</div>
      <h4>{title}</h4>
      <p>{text}</p>
      {action && (
        <button className="mini-btn" onClick={action.onClick}>
          {action.label}
        </button>
      )}
    </motion.div>
  );
}