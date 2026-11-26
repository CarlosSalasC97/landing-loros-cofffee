import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { categoryOptions, products } from "@/data/products";
import { ProductCatalog } from "./ProductCatalog";

export function CatalogSection() {
  return (
    <Section id="catalogo" tone="cream" nextTone="green">
      <SectionHeading
        eyebrow="Catálogo"
        title="Lo que preparamos"
        description="Crepas, malteadas y café hechos al momento, solo para llevar."
      />
      <ProductCatalog products={products} categories={categoryOptions} />
    </Section>
  );
}
