import type { ReactNode } from 'react';
import { MdClose } from 'react-icons/md';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  width?: number;
}

function Modal({ isOpen, onClose, title, children, footer, width = 480 }: ModalProps) {
  if (!isOpen) return null;

  return (
    <div className="ui-modal-overlay" onClick={onClose}>
      <div
        className="ui-modal"
        style={{ width }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="ui-modal__header">
          <h3 className="ui-modal__title">{title}</h3>
          <button className="ui-modal__close" onClick={onClose}>
            <MdClose size={18} />
          </button>
        </div>
        <div className="ui-modal__body">
          {children}
        </div>
        {footer && (
          <div className="ui-modal__footer">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export default Modal;
