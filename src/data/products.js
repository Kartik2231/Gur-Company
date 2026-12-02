import powder from "../assets/gur-powder.jpeg";
import almond from "../assets/gur-baadam.jpeg";
import syrup from "../assets/gur-syrup.jpeg";
import cubes from "../assets/fresh-gur.jpeg";
import blocks from "../assets/gur.jpeg";
import freshPowder from "../assets/freshgur-powder.jpeg";
import freshSyrup from "../assets/freshgur-syrup.jpeg";
import almondPackshot from "../assets/gur-baadam-removebg-preview.png";
import peanutPackshot from "../assets/gur-peanut-removebg-preview.png";
import powderGalleryImage from "../assets/image_f5dbc933.jpeg";
import blocksGalleryImage from "../assets/gur-frame.jpeg";
import blocksFieldImage from "../assets/image_52c69e5e.jpeg";

export const products = [
  { id: "jaggery-powder", price: 199, name: "Traditional Jaggery Powder", category: "Jaggery Powder", image: powder, images: [powder, powderGalleryImage], description: "Fine jaggery powder brings mellow cane sweetness to tea, porridge and baking. Its easy-pour texture makes everyday recipes simple to sweeten.", tag: "Everyday essential" },
  { id: "gur-almond", price: 249, name: "Gur Badam", category: "Gur Specials", image: almond, images: [almond, almondPackshot], description: "Almonds meet rich gur for a nutty bite with a gentle caramel finish. Pair it with tea or enjoy a small treat between meals.", tag: "Gur special" },
  { id: "gur-peanut", price: 179, name: "Gur Peanut", category: "Gur Specials", image: peanutPackshot, description: "Crunchy peanuts balance the deep sweetness of jaggery in this familiar snack. Share a piece with tea or save it for a quick sweet break.", tag: "Traditional favourite" },
  { id: "jaggery-syrup", price: 229, name: "Golden Jaggery Syrup", category: "Jaggery Syrup", image: syrup, description: "Pourable jaggery syrup sweetens pancakes and porridge with a caramel-like finish. Drizzle it over breakfast or stir it into a recipe.", tag: "Pourable goodness" },
  { id: "jaggery-cubes", price: 159, name: "Classic Jaggery Cubes", category: "Jaggery Cubes", image: cubes, description: "Neatly cut jaggery cubes make portioning easy for chai, warm milk and quick recipes. Drop one into a cup or enjoy a cube on its own.", tag: "Chai-time favourite" },
  { id: "jaggery-blocks", price: 149, name: "Pure Jaggery Blocks", category: "Jaggery Blocks", image: blocks, images: [blocks, blocksGalleryImage, blocksFieldImage], description: "A firm, traditional jaggery block brings bold cane flavour to slow cooking and family recipes. Break off what you need and keep the rest for later.", tag: "Classic form" },
  { id: "fresh-jaggery-powder", price: 189, name: "Fresh Gur Powder", category: "Jaggery Powder", image: freshPowder, images: [freshPowder, powderGalleryImage], description: "Scoopable gur powder blends into smoothies, breakfast bowls and homemade desserts. Stir it in for a mellow finishing note.", tag: "Kitchen staple" },
  { id: "fresh-jaggery-syrup", price: 219, name: "Fresh Gur Syrup", category: "Jaggery Syrup", image: freshSyrup, description: "Silky gur syrup pours easily into smoothies, breakfast bowls and sauces. Its mellow sweetness makes drinks and favourite recipes simple to finish.", tag: "Liquid gur" },
];
