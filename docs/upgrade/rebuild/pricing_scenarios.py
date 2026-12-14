"""Reference implementation of the Part 2 §12.2 formula, used to compute the §12.3 scenarios.
Run: python pricing_scenarios.py   (illustrative inputs only; every rate here is configuration, not fact)."""
import math

def price_point(x):
    v = math.ceil(x)
    while v % 10 != 9:
        v += 1
    return v

def price(list_usd, kg=None, fr_per_kg=None, fr_flat=None, fx=90.0, fx_buffer=0.02, disc=0.05,
          duty=0.22, pack=15.0, igst_not_creditable=False, igst=0.18,
          pay_fee_on_gross=0.0236, cod_rto=0.03, ship=0.07, mkt=0.10, margin=0.25, gst=0.18):
    usd_cost = list_usd * (1 - disc)
    fx_eff = fx * (1 + fx_buffer)
    goods = usd_cost * fx_eff
    freight_usd = fr_flat if fr_flat is not None else kg * fr_per_kg
    freight = freight_usd * fx_eff
    assessable = goods + freight
    duty_inr = assessable * duty
    igst_cost = (assessable + duty_inr) * igst if igst_not_creditable else 0.0
    landed = assessable + duty_inr + pack + igst_cost
    # payment fee is charged on the GROSS amount: fee = pay_fee_on_gross * net * (1 + gst)
    pct_costs = cod_rto + ship + mkt + margin + pay_fee_on_gross * (1 + gst)
    net = landed / (1 - pct_costs)
    gross = net * (1 + gst)
    return {"goods": goods, "freight": freight, "assessable": assessable, "duty": duty_inr, "igst_cost": igst_cost,
            "landed": landed, "pct_costs": pct_costs, "net": net, "gross": gross, "price": price_point(gross),
            "markup_on_landed": net / landed - 1}

SCENARIOS = {
    "A cheap case, consolidated freight US$10/kg": dict(list_usd=2.77, kg=0.06, fr_per_kg=10),
    "B cheap case, single-item quote US$3.13": dict(list_usd=2.77, fr_flat=3.13),
    "C mid-price US$20, 0.25 kg, US$10/kg": dict(list_usd=20, kg=0.25, fr_per_kg=10),
    "D higher-ticket US$45, 0.40 kg, US$7.9/kg": dict(list_usd=45, kg=0.40, fr_per_kg=7.9),
}

if __name__ == "__main__":
    for name, kw in SCENARIOS.items():
        a = price(**kw); b = price(**kw, igst_not_creditable=True)
        print(f"{name}: landed {a['landed']:.2f} -> {a['price']} | IGST not creditable: landed {b['landed']:.2f} -> {b['price']}")
