import ProductCard from './ProductCard';
import ProductLoader from './ProductLoader';

interface Product {
  id: string;
  name: string;
  price: string;
  imageUrl: string;
  imageAlt: string;
}

interface ProductGridProps {
  products?: Product[];
  isLoading?: boolean;
}

const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Camiseta Cósmica',
    price: '$29.99',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCYr-5RwG5C6765cop94Sf4GO-5CLm07anZoy4w-K3Ufst830wo-LAnNHT2NtEkwMwuFv4xvwjr0d3NR6gqaOX6Z_u3_-uUMMo2dCDRNXBwtGlkxcp7Rkev5Zk1KOWMtfoZY51sda19IOFAyM-wU9aITz0mwZFLALi7UBQtTQjoMj8l6c13wMNgBpHf2Ev4QcZdHypj89mV6ChMPW2F4ijLof2CA8IrEiV0D6rHsE7XG1K_cdC45DwxgbnZ2mh8lgrzYU5wWndBTlw',
    imageAlt: 'White t-shirt with a cosmic design',
  },
  {
    id: '2',
    name: 'Sudadera Geométrica',
    price: '$59.99',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuB4giH_NUUyBi755VI09tVf6g-jOXX3dEaoOIQAFXcC4IqisjMf9jNCsjSvMkdRSklAloysvxcYUF3cO7sW9bHRf81i_RI5yyolh6FuPsIk_ZkFlOeZQdZvq20e1VJGv84wSF4Mw-JAroCXmF2KXOCBD6QFhEJAEDICY1htnGZH39o-9v0jNuJd0Ux-bTZGxqj9ROQIPjevCkCrHKh3WX7CzJ1sn2sikk1U6_8QUL-aFllPU2yNNL_6J0KGtdDb7Tmqoro6YK82U1Y',
    imageAlt: 'Black hoodie with a geometric pattern',
  },
  {
    id: '3',
    name: "Tote Bag 'Abstracto'",
    price: '$19.99',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDxnjxnygD3n8y_RM4m6835cZiP60qeV1RkeXUmH1NmI6aRy-ltb3OWNLN7v5MYI50LJMhEPV_hMpvF4nqkUkD4Bs7XyWF8MpmrXY48q-qdG4EJ7hOpEo9PhtCsdcinm5CwseHc68Mpwu4aig8AM8a1AM024MPxAYMDHPF6GUOfBOAXdQLilY5T00odiTMo974a07t5fOk6It6n_axJPOgK8T9D7aDUdkpNy-l4g5YDAs4GcyGDkmAXnnHFafDF_P-YTDhN024nHNs',
    imageAlt: 'Tote bag with an abstract art print',
  },
  {
    id: '4',
    name: "Sudadera 'Energía'",
    price: '$54.99',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCDZ5Za2HDg1DZ-tfG-WC2bCqncsYeoDCSEaAs9uZzLiy3XibK9Ho3cxN_gTvjZ4OfnOPhh9L-4HmMz0caPe83irXHYPJT2e6ubcEGNmxrQXkLwcdmmJvOEYi2lQAWUT9ISbS1JX_nyBX9qrs9ski4usvxHNcu0rNxp0AG66ifIM11jVSGvOL_zBcJf5_Wk8ga7vd_e9VsOqejkNuJYqlZUo18hzGxjimvd1mMpSgzICqYo29mhURMAYmJPDbqLvAcxUZX9f5a1IHY',
    imageAlt: 'Light green sweatshirt',
  },
  {
    id: '5',
    name: "Zapatillas 'Impulso'",
    price: '$89.99',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAzprWiWuTOLioepbj9mmMGCbZaKPxXxdO3xPWIpwXgtXUbnfQmn-t_ejCNv-ZNzkNqL64t-MLDtLRjAX6UgposHEqDMiURCsuX3dworSNUmscsJJKs3nUXsNtsORKi-PASKCLhKjNqaK9_QqAl3Ox6Sleabv1zGoKgpP8G3t7KmnWI1EC-tWqa0feVfrM3OXVqUG4qUS0_Qgny46J7dgEg0UxbeEPuvZ88AXvkPzp4H-uQjSJ_HxOM4bPnd-3oCvtRgHmF-HHvZLo',
    imageAlt: 'Stylish sneakers with green details',
  },
  {
    id: '6',
    name: "Gorra 'Minimalista'",
    price: '$24.99',
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCYr-5RwG5C6765cop94Sf4GO-5CLm07anZoy4w-K3Ufst830wo-LAnNHT2NtEkwMwuFv4xvwjr0d3NR6gqaOX6Z_u3_-uUMMo2dCDRNXBwtGlkxcp7Rkev5Zk1KOWMtfoZY51sda19IOFAyM-wU9aITz0mwZFLALi7UBQtTQjoMj8l6c13wMNgBpHf2Ev4QcZdHypj89mV6ChMPW2F4ijLof2CA8IrEiV0D6rHsE7XG1K_cdC45DwxgbnZ2mh8lgrzYU5wWndBTlw',
    imageAlt: 'Minimalist cap design',
  },
];

export default function ProductGrid({
  products = mockProducts,
  isLoading = false,
}: ProductGridProps) {
  if (isLoading) {
    return <ProductLoader />;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          id={product.id}
          name={product.name}
          price={product.price}
          imageUrl={product?.imageUrl || ''}
          imageAlt={product?.imageAlt || ''}
        />
      ))}
    </div>
  );
}
