/**
 * Consistent empty value renderer
 * Use across all table columns for null/undefined/empty values
 */

export const showValue = (value, fallback = "—") => {
  if (value === null || value === undefined || value === "") {
    return <span style={{ color: "#9ca3af" }}>{fallback}</span>;
  }
  return value;
};

export const showText = (value, style = {}) => {
  if (value === null || value === undefined || value === "") {
    return <span style={{ color: "#9ca3af" }}>—</span>;
  }
  return <span style={style}>{value}</span>;
};

export const showBold = (value) => {
  if (value === null || value === undefined || value === "") {
    return <span style={{ color: "#9ca3af" }}>—</span>;
  }
  return <span style={{ fontWeight: 600 }}>{value}</span>;
};
