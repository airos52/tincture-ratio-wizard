import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, Droplets, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

type WeightUnit = "g" | "oz";
type VolumeUnit = "mL" | "fl oz";
type Ratio = "1:1.5" | "1:2" | "1:3" | "1:4" | "1:5" | "1:6" | "1:7" | "1:8" | "1:9" | "1:10" | "1:11" | "1:12";

interface Ingredient {
  name: string;
  enabled: boolean;
  percentage: number;
  locked: boolean;
}

const RATIOS: Ratio[] = ["1:1.5", "1:2", "1:3", "1:4", "1:5", "1:6", "1:7", "1:8", "1:9", "1:10", "1:11", "1:12"];
const OZ_TO_GRAMS = 28.3495;
const ML_TO_FLOZ = 0.033814;

const TinctureCalculator = () => {
  const [ratio, setRatio] = useState<Ratio>("1:5");
  const [herbWeight, setHerbWeight] = useState<string>("");
  const [weightUnit, setWeightUnit] = useState<WeightUnit>("g");
  const [volumeUnit, setVolumeUnit] = useState<VolumeUnit>("mL");
  const [ingredients, setIngredients] = useState<Ingredient[]>([
    { name: "Alcohol", enabled: true, percentage: 100, locked: false },
    { name: "Water", enabled: false, percentage: 0, locked: false },
    { name: "Glycerin", enabled: false, percentage: 0, locked: false },
    { name: "Vinegar", enabled: false, percentage: 0, locked: false },
    { name: "Honey", enabled: false, percentage: 0, locked: false },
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
    
    // Calculate other locked ingredients' total (excluding the one being changed)
    const otherLockedTotal = updatedIngredients
      .filter((ing, idx) => ing.enabled && ing.locked && idx !== changedIndex)
      .reduce((sum, ing) => sum + ing.percentage, 0);
    
    // Cap the new percentage to not exceed 100% with other locked ingredients
    const maxAllowed = 100 - otherLockedTotal;
    const cappedPercentage = Math.min(Math.max(0, newPercentage), maxAllowed);
    
    updatedIngredients[changedIndex].percentage = cappedPercentage;
    updatedIngredients[changedIndex].locked = true;

    const enabledIngredients = updatedIngredients.filter(ing => ing.enabled);
    const lockedTotal = enabledIngredients
      .filter(ing => ing.locked)
      .reduce((sum, ing) => sum + ing.percentage, 0);

    const remaining = 100 - lockedTotal;
    const unlockedIngredients = enabledIngredients.filter(ing => !ing.locked);

    if (unlockedIngredients.length > 0) {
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
  
  const convertVolume = (mL: number): number => {
    return volumeUnit === "fl oz" ? mL * ML_TO_FLOZ : mL;
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/20 to-background p-4">
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print-area, .print-area * {
            visibility: visible;
          }
          .print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          .no-print {
            display: none !important;
          }
          .print-area {
            background: white !important;
          }
        }
      `}</style>
      <div className="max-w-2xl mx-auto px-2 md:px-0">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Droplets className="w-8 h-8 text-primary" />
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">
              Tincture Calculator
            </h1>
          </div>
          <Button onClick={handlePrint} variant="outline" size="sm" className="no-print gap-2">
            <Printer className="w-4 h-4" />
            Print/PDF
          </Button>
        </div>

        <div className="space-y-4 print-area">
          {/* Compact Input Section */}
          <Card className="border-2 hover:border-primary/50 transition-colors">
            <CardContent className="pt-4 space-y-3">
              <div className="flex items-end gap-2">
                <div className="space-y-1.5">
                  <Label htmlFor="herbWeight" className="text-sm">Herb Weight</Label>
                  <Input
                    id="herbWeight"
                    type="number"
                    value={herbWeight}
                    onChange={(e) => setHerbWeight(e.target.value)}
                    className="w-24"
                  />
                </div>
                <Select value={weightUnit} onValueChange={(value: WeightUnit) => setWeightUnit(value)}>
                  <SelectTrigger className="w-28">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="g">Grams</SelectItem>
                    <SelectItem value="oz">Ounces</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              {weightUnit === "oz" && getHerbWeightInGrams() > 0 && (
                <div className="text-xs text-muted-foreground">
                  = {getHerbWeightInGrams().toFixed(2)} grams
                </div>
              )}

              <div className="flex items-end gap-2">
                <div className="space-y-1.5 flex-1">
                  <Label htmlFor="ratio" className="text-sm">Tincture Ratio</Label>
                  <Select value={ratio} onValueChange={(value: Ratio) => setRatio(value)}>
                    <SelectTrigger id="ratio">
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
              </div>
            </CardContent>
          </Card>

          {/* Results Card */}
          <Card className="border-2 border-primary bg-primary/5">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Total Volume</CardTitle>
                <Select value={volumeUnit} onValueChange={(value: VolumeUnit) => setVolumeUnit(value)}>
                  <SelectTrigger className="w-24 h-8">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="mL">mL</SelectItem>
                    <SelectItem value="fl oz">fl oz</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-3xl font-bold text-primary">
                {convertVolume(totalVolume).toFixed(2)} {volumeUnit}
              </div>

              <div className="border-t border-border pt-3">
                <h3 className="text-sm font-semibold mb-3 text-foreground">Ingredient Breakdown</h3>
                {ingredients.map((ingredient, index) => (
                  <div
                    key={ingredient.name}
                    className={`flex flex-col md:flex-row md:items-center gap-2 p-2 rounded transition-all ${
                      ingredient.enabled
                        ? "bg-background border border-primary/20"
                        : "bg-muted/30 border border-border opacity-60"
                    }`}
                  >
                    <div className="flex items-center gap-2 flex-1">
                      <Checkbox
                        checked={ingredient.enabled}
                        onCheckedChange={() => handleToggleIngredient(index)}
                        id={`ingredient-${index}`}
                        className="flex-shrink-0"
                      />
                      <Label
                        htmlFor={`ingredient-${index}`}
                        className="text-sm font-medium cursor-pointer flex-1"
                      >
                        {ingredient.name}
                      </Label>
                    </div>

                    {/* RIGHT SIDE — percentage + output */}
                    <div className="flex items-center gap-2 md:gap-3 flex-wrap md:flex-nowrap justify-end">
                      <Input
                        type="number"
                        value={Math.round(ingredient.percentage)}
                        onChange={(e) => handlePercentageChange(index, e.target.value)}
                        disabled={!ingredient.enabled}
                        className={`w-16 h-8 text-sm text-right ${ingredient.locked ? "font-bold" : ""}`}
                        min="0"
                        max="100"
                        step="1"
                      />
                      <span className="text-xs text-muted-foreground">% </span>

                      <span className="text-sm font-semibold text-primary w-16 text-right">
                        {convertVolume((totalVolume * ingredient.percentage) / 100).toFixed(2)}
                      </span>

                      <span className="text-xs text-muted-foreground">{volumeUnit}</span>
                    </div>
                  </div>
                ))}

                {/* Validation Warnings */}
                <div className="space-y-2 pt-2">
                  {totalPercentage > 100 && (
                    <Alert variant="destructive" className="py-2">
                      <AlertCircle className="h-3 w-3" />
                      <AlertDescription className="text-xs">
                        Total: {Math.round(totalPercentage)}% - must equal 100%
                      </AlertDescription>
                    </Alert>
                  )}
                  
                  {!hasEnabledIngredients && totalVolume > 0 && (
                    <Alert variant="destructive" className="py-2">
                      <AlertCircle className="h-3 w-3" />
                      <AlertDescription className="text-xs">
                        Select at least one ingredient
                      </AlertDescription>
                    </Alert>
                  )}

                  {hasEnabledIngredients && Math.abs(totalPercentage - 100) < 0.01 && (
                    <Alert className="border-primary bg-primary/5 py-2">
                      <AlertDescription className="text-primary font-semibold text-xs">
                        ✓ Total: {Math.round(totalPercentage)}%
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default TinctureCalculator;
