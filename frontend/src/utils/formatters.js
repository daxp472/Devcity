export const formatNumber = (num) => num.toLocaleString();
export const formatDate = (date) => new Date(date).toLocaleDateString();
export const formatScore = (score) => Math.round(score * 100) / 100;
