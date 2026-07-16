export const Card = ({ children, className = "" }) => (
  <section className={`glass rounded-lg p-5 shadow-soft ${className}`}>{children}</section>
);
