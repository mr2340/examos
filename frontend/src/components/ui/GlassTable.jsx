import React from 'react';

const GlassTable = ({ columns, data, className = '' }) => {
  return (
    <div className={`overflow-x-auto rounded-xl border border-purple-500/20 bg-slate-950/40 backdrop-blur-xl ${className}`}>
      <table className="w-full text-sm text-left text-slate-200">
        <thead className="text-xs text-purple-300 uppercase bg-purple-950/40 border-b border-purple-500/20">
          <tr>
            {columns.map((col, index) => (
              <th key={index} scope="col" className="px-6 py-4 font-semibold tracking-wider text-purple-300">
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-purple-500/10">
          {data.map((row, rowIndex) => (
            <tr key={rowIndex} className="hover:bg-purple-500/5 transition-colors group">
              {columns.map((col, colIndex) => (
                <td key={colIndex} className="px-6 py-4 whitespace-nowrap text-slate-300">
                  {col.cell ? col.cell(row) : row[col.accessor]}
                </td>
              ))}
            </tr>
          ))}
          {data.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="px-6 py-8 text-center text-purple-400/60">
                No data available
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default GlassTable;
