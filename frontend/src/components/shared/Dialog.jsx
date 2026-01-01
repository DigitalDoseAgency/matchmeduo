const Dialog = ({ open, onClose, children }) => {
  if (!open) return null;

  return (
    <div className="modal modal-open">
      <div className="modal-box">
        <button 
          className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2"
          onClick={onClose}
        >
          ✕
        </button>
        {children}
      </div>
      <div className="modal-backdrop" onClick={onClose}></div>
    </div>
  );
};

export default Dialog;