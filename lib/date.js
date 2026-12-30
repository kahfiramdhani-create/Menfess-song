export const locked = (iso) => Boolean(iso) && new Date(iso) > new Date();
export const formatDate = (iso) =>
  new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Asia/Jakarta' })
    .format(new Date(iso)) + ' WIB';
