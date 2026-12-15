# Tincture Ratio Master

Build a full UI + logic workflow for a “Tincture Ratio Calculator.”
This calculator must:


---

1. Ratio Selection

Provide a dropdown that lets the user select a tincture ratio representing weight : volume.

Options:
1:1.5, 1:2, 1:3, 1:4, 1:5, 1:6, 1:7, 1:8, 1:9, 1:10, 1:11, 1:12


The “1” refers to the weight of the herb, usually in grams.

The ratio dictates total volume (mL):


total_volume_ml = herb_weight * ratio_value

Example:
If 1:5 and 67 g, then total mL = 67 × 5 = 335 mL.


---

2. Herb Weight Input

Provide an input where the user can choose whether the herb weight is:

Grams (g)

Ounces (oz)



If ounces are used, auto-convert:

1 oz = 28.3495 grams
herb_weight_grams = herb_weight_oz * 28.3495

This converted gram value must be used to compute the total mL so the ratio remains correct.


---

3. Total Volume (mL)

Displayed as a non-editable auto-calculated field.

Shows the result of: herb_weight_grams × ratio_scale.



---

4. Solvent / Ingredient Breakdown

We must support up to 6 ingredient sources:

1. Alcohol


2. Water


3. Glycerin


4. Vinegar


5. Honey


6. Oil



Each ingredient row contains:

Checkbox (include/not include)

Percentage input (only active if checkbox checked)

Auto-calculated volume field (mL)


Logic:

Total percentage across all selected ingredients must always equal 100%.

If the user types a value in any percentage box:

That percentage becomes locked.

Remaining ingredients auto-divide the remaining %.


Auto-calculated field:


ingredient_volume_ml = total_volume_ml × (percentage / 100)

Behavior:

If the user selects multiple ingredients and enters one percentage, the system divides the remaining % across other selected ingredients.

If the user adjusts any percentage later, all non-locked ingredients recalc automatically.

Prevent total % from exceeding 100%.



---

5. Required Output Fields

Herb weight (entered or converted to g)

Ratio selected

Total volume (mL)

Per-ingredient volume breakdown (mL)

Percentages and dynamic distribution behavior



---

6. UI Requirements

Clean layout with clear sectioning:

“Herb Weight”

“Ratio”

“Total Volume”

“Ingredient Breakdown”


Live recalculations as the user changes any value.

Show warnings when:

Total % > 100%

No ingredients selected but total volume exists.




---

7. Code Requirements

Use reactive state (e.g., React, Svelte, Vue, or anything lovable chooses).

Keep calculation logic modular and well-named.

Handle:

weight unit conversions

ratio multiplication

percentage locking/unlocking logic

auto-redistribution of remaining percentages




---

Goal

Create a fully functional, interactive tincture calculator that:

Accepts weight in grams or ounces

Calculates total extraction volume from the ratio

Breaks total volume into ingredient percentages

Redistributes percentages automatically

Calculates exact mL for each ingredient in real time

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/a35ca31d-a167-43c3-b441-326a2f69c6da).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
