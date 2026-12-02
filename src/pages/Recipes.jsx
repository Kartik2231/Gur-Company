import React from "react";
import { Link } from "react-router-dom";
import pancakeImage from "../assets/Container(1).png";
import bowlImage from "../assets/image_b510d670.jpeg";
import gurImage from "../assets/gur-baadam.jpeg";
import syrupImage from "../assets/gur-syrup.jpeg";

const recipes = [
  {
    title: "Gur Sweet Pancakes",
    type: "Breakfast",
    time: "20 minutes",
    serves: "2 servings",
    image: pancakeImage,
    description: "Soft, golden pancakes naturally sweetened with jaggery.",
    ingredients: ["1 cup whole-wheat flour", "¾ cup milk", "2 tbsp grated jaggery", "1 tsp baking powder", "A pinch of cardamom", "Chopped nuts"],
    steps: ["Whisk flour, baking powder and cardamom in a bowl.", "Warm the milk and dissolve the jaggery in it.", "Combine wet and dry ingredients to make a smooth batter.", "Cook small ladles on a lightly greased pan until golden on both sides.", "Serve warm with chopped nuts."]
  },
  {
    title: "Everyday Gur Energy Bowl",
    type: "Snack",
    time: "10 minutes",
    serves: "1 serving",
    image: bowlImage,
    description: "A quick, nourishing bowl with nuts, seeds and a little gur sweetness.",
    ingredients: ["½ cup thick yogurt", "1 banana, sliced", "2 tbsp mixed nuts", "1 tbsp seeds", "1 tbsp chopped jaggery", "A pinch of cinnamon"],
    steps: ["Spoon the yogurt into a serving bowl.", "Arrange banana slices, nuts and seeds over the top.", "Scatter chopped jaggery and finish with cinnamon.", "Enjoy immediately for a quick snack."]
  },
  {
    title: "Badam Gur Bites",
    type: "Dessert",
    time: "25 minutes",
    serves: "8 bites",
    image: gurImage,
    description: "A simple no-fuss sweet bite inspired by the classic gur and almond pairing.",
    ingredients: ["½ cup almonds, roughly chopped", "½ cup soft jaggery", "1 tsp ghee", "¼ tsp cardamom powder"],
    steps: ["Toast the almonds in a dry pan and set aside.", "Warm ghee and jaggery over low heat until the jaggery softens.", "Stir in cardamom and toasted almonds.", "Cool slightly, shape into small bites and let set."]
  },
  {
    title: "Golden Gur Milk",
    type: "Drinks",
    time: "8 minutes",
    serves: "2 servings",
    image: syrupImage,
    description: "A comforting warm milk drink with the mellow sweetness of jaggery.",
    ingredients: ["2 cups milk", "1½ tbsp jaggery", "¼ tsp cardamom", "A few crushed nuts"],
    steps: ["Warm the milk gently in a saucepan.", "Turn off the heat and stir in jaggery until dissolved.", "Add cardamom and mix well.", "Pour into cups and garnish with crushed nuts."]
  }
];

export default function Recipes() {
  return (
    <main className="recipes-page">
      <section className="recipes-hero">
        <p className="shop-eyebrow">GUR LIFE · FROM OUR KITCHEN</p>
        <h1>Simple recipes.<br /><em>Naturally sweeter moments.</em></h1>
        <p>Easy, feel-good ideas that bring the goodness of gur into everyday breakfasts, snacks and treats.</p>
        <a className="recipes-hero-link" href="#recipe-collection">Explore recipes ↓</a>
      </section>

      <section className="recipes-intro">
        <span className="shop-eyebrow">A LITTLE INSPIRATION</span>
        <h2>Make something delicious</h2>
        <p>Each recipe is made for home kitchens, with simple ingredients and the familiar, rich taste of jaggery.</p>
      </section>

      <section className="recipes-grid-section" id="recipe-collection">
        <div className="recipes-grid">
          {recipes.map((recipe, index) => (
            <article className="recipe-card" key={recipe.title}>
              <div className="recipe-image-wrap">
                <img src={recipe.image} alt={recipe.title} loading="lazy" />
                <span className="recipe-number">0{index + 1}</span>
              </div>
              <div className="recipe-card-content">
                <div className="recipe-meta"><span>{recipe.type}</span><span>{recipe.time}</span><span>{recipe.serves}</span></div>
                <h3>{recipe.title}</h3>
                <p>{recipe.description}</p>
                <details className="recipe-details">
                  <summary>View ingredients & method <span>＋</span></summary>
                  <div className="recipe-method">
                    <h4>Ingredients</h4>
                    <ul>{recipe.ingredients.map((item) => <li key={item}>{item}</li>)}</ul>
                    <h4>Method</h4>
                    <ol>{recipe.steps.map((step) => <li key={step}>{step}</li>)}</ol>
                  </div>
                </details>
                <Link className="recipe-shop-link" to="/shop">Shop gur products <span aria-hidden="true">↗</span></Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="recipes-footer-cta">
        <div><span className="shop-eyebrow">SWEETEN THE EVERYDAY</span><h2>Bring a little gur into your kitchen.</h2></div>
        <Link to="/shop">Explore the collection</Link>
      </section>
    </main>
  );
}
