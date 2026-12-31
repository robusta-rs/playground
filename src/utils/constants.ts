export const PLAYGROUND_DEMO_CODE = `
package coffee;

import java.util.Comparator;
import java.util.List;
import java.util.Map;

/** Coffees on the menu, by roast. */
public class Menu {
    private final Map<Roast, List<Coffee>> coffees;

    public Menu(Map<Roast, List<Coffee>> coffees) { this.coffees = coffees; }

    public List<String> strongest(Roast roast, int limit) {
        if (!coffees.containsKey(roast)) {
            throw new IllegalArgumentException(String.format("There is no coffee with a %s roast on the menu, only %s", roast, coffees.keySet()));
        }
        else {
            return coffees.get(roast).stream().filter(coffee -> coffee.robusta() > 50).map(coffee -> coffee.name().toUpperCase()).limit(limit).toList();
        }
    }
}
`.trim();
