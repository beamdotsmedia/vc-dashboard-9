import React from 'react';

const SalesTable = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border text-muted-foreground">
        No data available
      </div>
    );
  }

  const headers = Object.keys(data[0]);

  return (
    <div className="w-full overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted/50 text-xs font-medium uppercase text-muted-foreground">
            <tr>
              {headers.map((header) => (
                <th key={header} className="px-6 py-4">
                  {header.replace(/_/g, ' ')}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {data.map((row, index) => (
              <tr key={index} className="transition-colors hover:bg-muted/30">
                {headers.map((header) => (
                  <td key={`${index}-${header}`} className="whitespace-nowrap px-6 py-4 font-medium">
                    {formatValue(header, row[header])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const formatValue = (key, value) => {
  if (key === 'revenue' || key === 'cost' || key === 'profit') {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  }
  if (key === 'orders' || key === 'visitors' || key === 'customers') {
    return new Intl.NumberFormat('en-US').format(value);
  }
  return value;
};

export default SalesTable;
