export function formatHour(h) {
  return `${String(h).padStart(2, '0')}:00`;
}

export function formatTimeRange(s, e) {
  return `${formatHour(s)} ~ ${formatHour(e)}`;
}

// date: "YYYY-MM-DD", reservations: [{startHour, endHour, userId, id, status}]
// returns: { 0: 'past'|'available'|'booked'|{type:'mine',reservationId}, ... }
export function computeSlotStatuses(reservations, myUid, date) {
  const now = new Date();
  const result = {};
  for (let h = 0; h < 24; h++) {
    const slotTime = new Date(`${date}T${String(h).padStart(2, '0')}:00:00`);
    if (slotTime <= now) {
      result[h] = 'past';
      continue;
    }
    const r = reservations.find(rv =>
      rv.status !== 'cancelled' && rv.startHour <= h && h < rv.endHour
    );
    if (!r) result[h] = 'available';
    else if (r.userId === myUid) result[h] = { type: 'mine', reservationId: r.id, startHour: r.startHour, endHour: r.endHour };
    else result[h] = 'booked';
  }
  return result;
}

export function isOverlapping(existing, startHour, endHour, excludeId = null) {
  return existing.some(r => {
    if (r.id === excludeId || r.status === 'cancelled') return false;
    return r.startHour < endHour && r.endHour > startHour;
  });
}
