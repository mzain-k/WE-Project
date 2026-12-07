const CMS_ID_REGEX = /^\d{6}$/;

const isValidCmsId = (value) => {
  return CMS_ID_REGEX.test(String(value));
};

export {
  CMS_ID_REGEX,
  isValidCmsId,
};