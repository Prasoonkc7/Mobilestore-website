import { Link } from "react-router-dom";

const categories = [
  { label: "Smartphones", value: "smartphone" },
  { label: "Phone Accessories", value: "accessory" },
  { label: "Chargers", accessoryType: "charger" },
  { label: "Earphones", accessoryType: "earphones" },
  { label: "Smartwatches", value: "wearable" }
];

function CategoryLinks() {
  return (
    <section>
      <h2>Shop by Category</h2>
      <div className="category-links">
        {categories.map((category) => (
          <Link
            key={category.label}
            to={
              category.accessoryType
                ? `/products?category=accessory&accessoryType=${category.accessoryType}`
                : `/products?category=${category.value}`
            }
          >
            {category.label}
          </Link>
        ))}
      </div>
    </section>
  );
}

export default CategoryLinks;