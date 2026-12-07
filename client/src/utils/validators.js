const isValidCmsId = (value) => {
  return /^\d{6}$/.test(String(value));
};

export {
  isValidCmsId,
};