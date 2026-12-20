import { useId } from 'react';
import { Button, Modal } from 'antd';
import { ArrowUpRight, CheckCircle2, X } from 'lucide-react';
import './SubmissionModal.scss';

export function SubmissionModal({
  open = false,
  kicker = '',
  title = '',
  subtitle = '',
  insertMessage = '',
  receipt = [],
  primaryLabel = 'Done',
  secondaryAction = null,
  onClose,
}) {
  const titleId = useId();
  const kickerId = useId();
  const subtitleId = useId();

  const receiptRows = Array.isArray(receipt)
    ? receipt.filter((row) => Boolean(row && row.label && row.value))
    : [];

  const hasSecondaryAction = Boolean(secondaryAction && secondaryAction.label);

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      centered
      width={460}
      destroyOnHidden
      closeIcon={<X size={16} aria-hidden="true" />}
      className="submission-modal-antd"
      bodyProps={{ 'data-lenis-prevent': '' }}
      modalRender={(modal) => <div data-lenis-prevent="">{modal}</div>}
      aria-labelledby={title ? titleId : kicker ? kickerId : undefined}
      aria-describedby={subtitle ? subtitleId : undefined}
    >
      <div className="submission-modal__antd-inner" data-lenis-prevent>
        <div className="submission-modal__header">
          <div className="submission-modal__header-main">
            <span className="submission-modal__badge" aria-hidden="true">
              <CheckCircle2 size={20} strokeWidth={2.1} />
            </span>

            {kicker && (
              <div className="submission-modal__kicker-wrap">
                <span id={kickerId} className="submission-modal__kicker">
                  {kicker}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="submission-modal__body">
          {title && (
            <h2 id={titleId} className="submission-modal__title">
              {title}
            </h2>
          )}

          {subtitle && (
            <p id={subtitleId} className="submission-modal__subtitle">
              {subtitle}
            </p>
          )}

          {insertMessage && (
            <p className="submission-modal__insert-message" role="status">
              <span>{insertMessage}</span>
            </p>
          )}

          {receiptRows.length > 0 && (
            <dl className="submission-modal__receipt">
              {receiptRows.map((row, index) => (
                <div
                  key={`${row.label}-${index}`}
                  className="submission-modal__receipt-row"
                >
                  <dt className="submission-modal__receipt-label">{row.label}</dt>
                  <dd className="submission-modal__receipt-value">{row.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        <div className="submission-modal__footer">
          {hasSecondaryAction && (
            <Button
              type="default"
              href={secondaryAction.href || undefined}
              onClick={secondaryAction.onClick}
              icon={<ArrowUpRight size={14} aria-hidden="true" />}
              iconPlacement="end"
              className="submission-modal__secondary-action"
            >
              {secondaryAction.label}
            </Button>
          )}

          <Button
            type="primary"
            size="large"
            onClick={onClose}
            className="submission-modal__primary-antd-btn"
          >
            {primaryLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export default SubmissionModal;
