#!/usr/bin/env python3
import json
import sys
import warnings

warnings.filterwarnings("ignore")

import numpy as np
import pandas as pd
from sklearn.metrics import mean_absolute_error, mean_squared_error
from statsmodels.tsa.arima.model import ARIMA


def build_series(records):
    if not records:
        raise ValueError("No time-series records were provided.")

    df = pd.DataFrame(records)
    if "date" not in df.columns or "sales_qty" not in df.columns:
        raise ValueError("Each record must have 'date' and 'sales_qty'.")

    df["date"] = pd.to_datetime(df["date"], errors="coerce")
    df["sales_qty"] = pd.to_numeric(df["sales_qty"], errors="coerce")
    df = df.dropna(subset=["date", "sales_qty"]).sort_values("date")

    if df.empty:
        raise ValueError("No valid rows after parsing dates and sales quantities.")

    monthly = (
        df.set_index("date")["sales_qty"]
        .resample("ME")
        .sum()
        .asfreq("ME", fill_value=0)
    )
    return monthly


def select_order(train_series, use_auto_arima=True):
    default_order = (1, 1, 1)
    if not use_auto_arima:
        return default_order

    try:
        from pmdarima import auto_arima

        model = auto_arima(
            train_series,
            seasonal=False,
            stepwise=True,
            suppress_warnings=True,
            error_action="ignore",
            trace=False,
        )
        return model.order
    except Exception:
        return default_order


def run_forecast(monthly_sales, months=3, test_months=3, use_auto_arima=True):
    if len(monthly_sales) < max(6, test_months + 2):
        raise ValueError(
            f"Not enough monthly points ({len(monthly_sales)}). Need at least {max(6, test_months + 2)}."
        )

    train = monthly_sales.iloc[:-test_months]
    test = monthly_sales.iloc[-test_months:]

    order = select_order(train, use_auto_arima=use_auto_arima)

    model = ARIMA(train, order=order)
    model_fit = model.fit()

    test_forecast = model_fit.forecast(steps=len(test))

    mae = float(mean_absolute_error(test, test_forecast))
    rmse = float(np.sqrt(mean_squared_error(test, test_forecast)))

    non_zero_mask = test != 0
    if non_zero_mask.sum() > 0:
        mape = float((np.abs((test[non_zero_mask] - test_forecast[non_zero_mask]) / test[non_zero_mask]).mean()) * 100)
    else:
        mape = None

    final_model = ARIMA(monthly_sales, order=order).fit()
    future_forecast = final_model.forecast(steps=months)

    future_index = pd.date_range(
        start=monthly_sales.index[-1] + pd.offsets.MonthEnd(1),
        periods=months,
        freq="ME",
    )

    forecast_rows = []
    for dt, value in zip(future_index, future_forecast.values):
        forecast_rows.append(
            {
                "month": dt.strftime("%Y-%m"),
                "predicted_sales": max(0, round(float(value), 2)),
            }
        )

    return {
        "arima_order": list(order),
        "train_months": int(len(train)),
        "test_months": int(len(test)),
        "metrics": {
            "mae": round(mae, 4),
            "rmse": round(rmse, 4),
            "mape": None if mape is None else round(mape, 2),
        },
        "forecast": forecast_rows,
        "history": [
            {"month": idx.strftime("%Y-%m"), "sales_qty": round(float(val), 2)}
            for idx, val in monthly_sales.items()
        ],
    }


def main():
    try:
        payload_text = sys.stdin.read().strip()
        if not payload_text:
            raise ValueError("No input payload found on stdin.")

        payload = json.loads(payload_text)
        records = payload.get("records", [])
        months = int(payload.get("months", 3))
        test_months = int(payload.get("test_months", 3))
        use_auto_arima = bool(payload.get("use_auto_arima", True))

        if months < 1 or months > 24:
            raise ValueError("'months' must be between 1 and 24.")
        if test_months < 1 or test_months > 12:
            raise ValueError("'test_months' must be between 1 and 12.")

        monthly_sales = build_series(records)
        result = run_forecast(
            monthly_sales,
            months=months,
            test_months=test_months,
            use_auto_arima=use_auto_arima,
        )

        print(json.dumps({"success": True, "data": result}))
    except Exception as exc:
        print(json.dumps({"success": False, "error": str(exc)}))
        sys.exit(1)


if __name__ == "__main__":
    main()
