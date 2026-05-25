import { Car, Fuel, Users } from 'lucide-react'

const getVehiclePriceRange = (type) => {
  const ranges = {
    'BMW/LC 300': [180000, 800000],
    'V8': [100000, 450000],
    'TXL Prado': [180000, 360000],
    'Toyota RAV4': [50000, 250000],
    'Toyota Vigo': [150000, 250000],
    'Highroof Van': [100000, 450000],
    'Staria Van': [100000, 550000],
    'Coaster Bus': [100000, 400000],
    'Executive Bus': [250000, 1100000],
    'Presidential Bus': [350000, 1200000],
  }

  return ranges[type] || null
}

export default function VehicleCard({ vehicle, onClick, actions }) {

  const statusClass =
    vehicle.status === 'available'
      ? 'badge-available'
      : 'badge-booked'

  const range = getVehiclePriceRange(vehicle.type)

  return (
    <div
      onClick={onClick}
      className={`card group flex flex-col gap-4 transition-all duration-200
      ${onClick
        ? 'cursor-pointer hover:border-slate-600 hover:shadow-xl hover:shadow-slate-900/60'
        : ''
      }`}
    >

      {/* IMAGE */}
      <div className="relative rounded-xl overflow-hidden bg-slate-800 aspect-video flex items-center justify-center">

        {vehicle.image ? (
          <img
            src={`http://127.0.0.1:8000/uploads/${vehicle.image}`}
            alt={`${vehicle.brand} ${vehicle.model}`}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="flex flex-col items-center gap-2 text-slate-600">
            <Car size={40} />
            <span className="text-xs font-mono">No photo</span>
          </div>
        )}

        {/* STATUS */}
        <span className={`absolute top-3 right-3 ${statusClass}`}>
          {vehicle.status}
        </span>

      </div>

      {/* INFO */}
      <div className="flex-1">

        <h3 className="font-display text-lg font-semibold text-white leading-tight">
          {vehicle.brand}{' '}
          <span className="text-brand-400">
            {vehicle.model}
          </span>
        </h3>

        <div className="mt-3 flex flex-wrap gap-3">

          <span className="flex items-center gap-1.5 text-xs text-slate-400">
            <Fuel size={13} className="text-slate-500" />
            {vehicle.type}
          </span>

          {vehicle.driver_name && (
            <span className="flex items-center gap-1.5 text-xs text-slate-400">
              <Users size={13} className="text-slate-500" />
              {vehicle.driver_name}
            </span>
          )}

        </div>

      </div>

      {/* PRICE + ACTIONS */}
      <div className="flex items-center justify-between pt-3 border-t border-slate-800">

        <div>
          {range ? (
            <>
              <span className="text-brand-400 font-semibold font-mono text-lg">
                {range[0].toLocaleString()} - {range[1].toLocaleString()}
              </span>

              <span className="text-slate-500 text-xs ml-1">
                RWF 
              </span>
            </>
          ) : (
            <span className="text-slate-500 text-sm">
              N/A (no rate)
            </span>
          )}
        </div>

        {actions && (
          <div
            className="flex gap-2"
            onClick={(e) => e.stopPropagation()}
          >
            {actions}
          </div>
        )}

      </div>

    </div>
  )
}