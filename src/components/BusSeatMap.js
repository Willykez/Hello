import React from 'react';

// Tanzanian coach seat map: door on the left-front, driver on the right-front,
// 2x2 (or 2x1 for Executive) with a full-width back row.
function Wheel() {
  return (
    <svg viewBox="0 0 24 24" className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="2.2" />
      <path d="M12 14.2V21M9.9 11 3.4 9.3M14.1 11l6.5-1.7" />
    </svg>
  );
}

function Seat({ seat, booked, selected, onToggle }) {
  const state = booked ? 'booked' : selected ? 'selected' : 'available';
  return (
    <button
      type="button"
      disabled={booked}
      onClick={() => onToggle(seat.number)}
      aria-pressed={selected}
      aria-label={`Seat ${seat.number}${seat.window ? ', window' : ''}, ${state}`}
      className={`seat ${state}`}
    >
      {seat.number}
      {seat.window && !booked && <span className={`seat-window ${seat.position === 1 ? "l" : "r"}`} aria-hidden="true" />}
    </button>
  );
}

function BusSeatMap({ seats = [], layout = '2x2', bookedSeats = [], selectedSeats = [], onToggle }) {
  const perRow = layout === '2x1' ? 3 : 4;
  const rows = {};
  seats.forEach((s) => { (rows[s.row] = rows[s.row] || []).push(s); });
  const rowNums = Object.keys(rows).map(Number).sort((a, b) => a - b);
  const lastRow = rowNums[rowNums.length - 1];

  const renderSeat = (seat) => (
    <Seat key={seat.number} seat={seat} booked={bookedSeats.includes(seat.number)}
      selected={selectedSeats.includes(seat.number)} onToggle={onToggle} />
  );

  return (
    <div className="mx-auto w-full max-w-[19rem]">
      <p className="text-center text-[11px] font-semibold uppercase tracking-widest text-gray-400 mb-2">Front · Mbele</p>
      <div className="bus-body">
        <div className="flex items-center justify-between px-1 pb-3 mb-3 border-b-2 border-dashed border-gray-200">
          <div className="flex flex-col items-center text-[10px] font-semibold text-gray-400 w-14">
            <span className="w-9 h-1.5 rounded bg-gray-300 mb-1" /> Door
          </div>
          <div className="flex flex-col items-center text-[10px] font-semibold text-gray-400 w-14">
            <Wheel /> Driver
          </div>
        </div>
        <div className="flex flex-col gap-2">
          {rowNums.map((n) => {
            const r = rows[n].slice().sort((a, b) => a.position - b.position);
            const isBack = n === lastRow;
            return (
              <div key={n} className="flex justify-center gap-1.5">
                {isBack ? r.map(renderSeat) : (
                  <>
                    {r.slice(0, 2).map(renderSeat)}
                    <span className="w-6 flex-none" aria-hidden="true" />
                    {r.slice(2, perRow).map(renderSeat)}
                    {perRow === 3 && <span className="seat-spacer" aria-hidden="true" />}
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
      <p className="text-center text-[11px] font-semibold uppercase tracking-widest text-gray-400 mt-2">Back · Nyuma</p>
    </div>
  );
}

export default BusSeatMap;
