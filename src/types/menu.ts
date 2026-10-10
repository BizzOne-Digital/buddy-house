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

export interface RestaurantHours {
  day: string;
  hours: string;
  note?: string;
}

export interface MenuData {
  restaurant: {
    name: string;
    logo: string;
    address: string;
    phone: string;
    mapsUrl: string;
    hours: RestaurantHours[];
  };
  categories: MenuCategory[];
}
