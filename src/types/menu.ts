export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string | null;
}

export interface MenuCategory {
  id: string;
  name: string;
  image: string;
  items: MenuItem[];
}

export interface MenuData {
  restaurant: {
    name: string;
    logo: string;
    address: string;
  };
  categories: MenuCategory[];
}
