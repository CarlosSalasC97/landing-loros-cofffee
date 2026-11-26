import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { categoryOptions, products } from "@/data/products";
import { ProductCatalog } from "./ProductCatalog";

export function CatalogSection() {
  return (
    <Section id="catalogo" tone="cream">
      <SectionHeading
        eyebrow="Catálogo"
        title="Lo que preparamos"
        description="Bebidas, café para llevar a casa y repostería hecha aquí mismo."
      />
      <ProductCatalog products={products} categories={categoryOptions} />
    </Section>
  );
}
