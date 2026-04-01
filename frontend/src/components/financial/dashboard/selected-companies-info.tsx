"use client";

import { CompanyAggregatorSelector } from "../header/company-aggregator-selector";

export function SelectedCompaniesInfo() {
  return (
    <div className="m-1 p-1">
      <div className="flex flex-row justify-between items-center">
        <div>
        </div>
        <CompanyAggregatorSelector />
      </div>
    </div>
  );
}
