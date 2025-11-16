import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, Droplets } from "lucide-react";

type WeightUnit = "g" | "oz";
type Ratio = "1:1.5" | "1:2" | "1:3" | "1:4" | "1:5" | "1:6" | "1:7" | "1:8" | "1:9" | "1:10" | "1:11" | "1:12";

interface Ingredient {
  name: string;
  enabled: boolean;
  percentage: number;
  locked: boolean;
}

const RATIOS: Ratio[] = ["1:1.5", "1:2", "1:3", "1:4", "1:5", "1:6", "1:7", "1:8", "1:9", "1:10", "1:11", "1:12"];
const OZ_TO_GRAMS = 28.3495;

const TinctureCalculator = () => {
  const [ratio, setRatio] = useState<Ratio>("1:5");
  const [herbWeight, setHerbWeight] = useState<string>("67");
  const [weightUnit, setWeightUnit] = useState<WeightUnit>("g");
  const [ingredients, setIngredients] = useState<Ingredient[]>([
    { name: "Alcohol", enabled: true, percentage: 100, locked: false },
    { name: "Water", enabled: false, percentage: 0, locked: false },
    { name: "Glycerin", enabled: false, percentage: 0, locked: false },
    { name: "Vinegar", enabled: false, percentage: 0, locked: false },
    { name: "Honey", enabled: false, percentage: 0, locked: false },
    { name: "Oil", enabled: false, percentage: 0, locked: false },
  ]);

  const getRatioValue = (ratio: Ratio): number => {
    return parseFloat(ratio.split(":")[1]);
  };

  const getHerbWeightInGrams = (): number => {
    const weight = parseFloat(herbWeight) || 0;
    return weightUnit === "oz" ? weight * OZ_TO_GRAMS : weight;
  };

  const getTotalVolume = (): number => {
    return getHerbWeightInGrams() * getRatioValue(ratio);
  };

  const getTotalPercentage = (): number => {
    return ingredients
      .filter(ing => ing.enabled)
      .reduce((sum, ing) => sum + ing.percentage, 0);
  };

  const redistributePercentages = (changedIndex: number, newPercentage: number) => {
    const updatedIngredients = [...ingredients];
    updatedIngredients[changedIndex].percentage = newPercentage;
    updatedIngredients[changedIndex].locked = true;

    const enabledIngredients = updatedIngredients.filter(ing => ing.enabled);
    const lockedTotal = enabledIngredients
      .filter(ing => ing.locked)
      .reduce((sum, ing) => sum + ing.percentage, 0);

    const remaining = 100 - lockedTotal;
    const unlockedIngredients = enabledIngredients.filter(ing => !ing.locked);

    if (unlockedIngredients.length > 0 && remaining >= 0) {
      const perIngredient = remaining / unlockedIngredients.length;
      updatedIngredients.forEach((ing, idx) => {
        if (ing.enabled && !ing.locked) {
          updatedIngredients[idx].percentage = Math.max(0, perIngredient);
        }
      });
    }

    setIngredients(updatedIngredients);
  };

  const handleToggleIngredient = (index: number) => {
    const updatedIngredients = [...ingredients];
    updatedIngredients[index].enabled = !updatedIngredients[index].enabled;
    
    if (!updatedIngredients[index].enabled) {
      updatedIngredients[index].percentage = 0;
      updatedIngredients[index].locked = false;
    }

    const enabledCount = updatedIngredients.filter(ing => ing.enabled).length;
    
    if (enabledCount > 0) {
      const unlockedEnabled = updatedIngredients.filter(ing => ing.enabled && !ing.locked);
      const lockedTotal = updatedIngredients
        .filter(ing => ing.enabled && ing.locked)
        .reduce((sum, ing) => sum + ing.percentage, 0);
      
      const remaining = 100 - lockedTotal;
      
      if (unlockedEnabled.length > 0 && remaining >= 0) {
        const perIngredient = remaining / unlockedEnabled.length;
        updatedIngredients.forEach((ing, idx) => {
          if (ing.enabled && !ing.locked) {
            updatedIngredients[idx].percentage = Math.max(0, perIngredient);
          }
        });
      }
    }

    setIngredients(updatedIngredients);
  };

  const handlePercentageChange = (index: number, value: string) => {
    const newPercentage = Math.max(0, Math.min(100, parseFloat(value) || 0));
    redistributePercentages(index, newPercentage);
  };

  const totalVolume = getTotalVolume();
  const totalPercentage = getTotalPercentage();
  const hasEnabledIngredients = ingredients.some(ing => ing.enabled);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/20 to-background p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-3">
            <Droplets className="w-10 h-10 text-primary" />
            <h1 className="text-4xl md:text-5xl font-bold text-foreground">
              Tincture Ratio Calculator
            </h1>
          </div>
          <p className="text-muted-foreground text-lg">
            Calculate precise ingredient volumes for herbal tinctures
          </p>
        </div>

        <div className="space-y-6">
          {/* Herb Weight Section */}
          <Card className="border-2 hover:border-primary/50 transition-colors">
            <CardHeader>
              <CardTitle className="text-2xl">Herb Weight</CardTitle>
              <CardDescription>Enter the weight of your herb material</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="herbWeight">Weight</Label>
                  <Input
                    id="herbWeight"
                    type="number"
                    value={herbWeight}
                    onChange={(e) => setHerbWeight(e.target.value)}
                    placeholder="67"
                    className="text-lg"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="weightUnit">Unit</Label>
                  <Select value={weightUnit} onValueChange={(value: WeightUnit) => setWeightUnit(value)}>
                    <SelectTrigger id="weightUnit" className="text-lg">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="g">Grams (g)</SelectItem>
                      <SelectItem value="oz">Ounces (oz)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              {weightUnit === "oz" && (
                <div className="text-sm text-muted-foreground bg-muted p-3 rounded-md">
                  Converted: {getHerbWeightInGrams().toFixed(2)} grams
                </div>
              )}
            </CardContent>
          </Card>

          {/* Ratio Section */}
          <Card className="border-2 hover:border-primary/50 transition-colors">
            <CardHeader>
              <CardTitle className="text-2xl">Tincture Ratio</CardTitle>
              <CardDescription>Select the herb to solvent ratio (weight : volume)</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label htmlFor="ratio">Ratio</Label>
                <Select value={ratio} onValueChange={(value: Ratio) => setRatio(value)}>
                  <SelectTrigger id="ratio" className="text-lg">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {RATIOS.map((r) => (
                      <SelectItem key={r} value={r}>
                        {r}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Total Volume */}
          <Card className="border-2 border-primary bg-primary/5">
            <CardHeader>
              <CardTitle className="text-2xl">Total Volume</CardTitle>
              <CardDescription>Calculated extraction volume</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-primary">
                {totalVolume.toFixed(2)} mL
              </div>
            </CardContent>
          </Card>

          {/* Ingredients Breakdown */}
          <Card className="border-2 hover:border-primary/50 transition-colors">
            <CardHeader>
              <CardTitle className="text-2xl">Ingredient Breakdown</CardTitle>
              <CardDescription>
                Select ingredients and adjust percentages (must total 100%)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {ingredients.map((ingredient, index) => (
                <div
                  key={ingredient.name}
                  className={`grid grid-cols-1 md:grid-cols-12 gap-4 p-4 rounded-lg border-2 transition-all ${
                    ingredient.enabled
                      ? "bg-primary/5 border-primary/30"
                      : "bg-muted/30 border-border"
                  }`}
                >
                  <div className="md:col-span-3 flex items-center space-x-3">
                    <Checkbox
                      checked={ingredient.enabled}
                      onCheckedChange={() => handleToggleIngredient(index)}
                      id={`ingredient-${index}`}
                    />
                    <Label
                      htmlFor={`ingredient-${index}`}
                      className="text-base font-semibold cursor-pointer"
                    >
                      {ingredient.name}
                    </Label>
                  </div>
                  
                  <div className="md:col-span-4 space-y-1">
                    <Label className="text-xs text-muted-foreground">Percentage</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        value={ingredient.percentage.toFixed(1)}
                        onChange={(e) => handlePercentageChange(index, e.target.value)}
                        disabled={!ingredient.enabled}
                        className={ingredient.locked ? "font-bold" : ""}
                        min="0"
                        max="100"
                        step="0.1"
                      />
                      <span className="text-muted-foreground">%</span>
                    </div>
                  </div>

                  <div className="md:col-span-5 space-y-1">
                    <Label className="text-xs text-muted-foreground">Volume</Label>
                    <div className="text-2xl font-bold text-primary">
                      {((totalVolume * ingredient.percentage) / 100).toFixed(2)} mL
                    </div>
                  </div>
                </div>
              ))}

              {/* Validation Warnings */}
              <div className="space-y-2 pt-4">
                {totalPercentage > 100 && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      Total percentage is {totalPercentage.toFixed(1)}% - it must equal 100%
                    </AlertDescription>
                  </Alert>
                )}
                
                {!hasEnabledIngredients && totalVolume > 0 && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      No ingredients selected. Please select at least one ingredient.
                    </AlertDescription>
                  </Alert>
                )}

                {hasEnabledIngredients && Math.abs(totalPercentage - 100) < 0.01 && (
                  <Alert className="border-primary bg-primary/5">
                    <AlertDescription className="text-primary font-semibold">
                      ✓ Total percentage: {totalPercentage.toFixed(1)}%
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default TinctureCalculator;
