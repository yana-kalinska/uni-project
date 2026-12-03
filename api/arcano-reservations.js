module.exports = async function handleReservation(request, response) {
  const { reservation } = await import('../projects/arcano/reservations.mjs');
  return reservation(request, response, process.env);
};
