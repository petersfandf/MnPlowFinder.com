// Map of SEO content for specific cities
const cityContent: Record<string, { title: string; description: string; about: string }> = {
  "lake-city": {
    title: "Snow Removal in Lake City, MN",
    description: "Find the best driveway plowing and sidewalk clearing services in Lake City. Local providers for residential and commercial snow removal.",
    about: "Lake City residents know that when winter hits Lake Pepin, the snow can pile up fast. Whether you live downtown or up on the bluffs, keeping your driveway clear is essential for safety. Our directory lists trusted local operators who serve the Lake City area, offering everything from shovel crews for sidewalks to heavy-duty plowing for long driveways."
  },
  "red-wing": {
    title: "Snow Plowing Services in Red Wing, MN",
    description: "Top rated snow removal companies in Red Wing, Minnesota. Get quotes for seasonal contracts or one-time plowing.",
    about: "Red Wing's historic streets and steep hills require experienced snow removal operators. Browse our list of Red Wing based snow plow services to find the right fit for your home or business. Many providers here also offer salting and sanding services to handle the icy conditions common in the river valley."
  },
  "wabasha": {
    title: "Wabasha MN Snow Removal Directory",
    description: "Local snow plow contractors in Wabasha and Kellogg. Residential and commercial winter services.",
    about: "Don't get stuck this winter. Find reliable snow removal services in Wabasha. From the flats near the river to the surrounding rural areas, our listed providers have the equipment to handle Minnesota winters. Support local Wabasha businesses by hiring from our directory."
  },
  "rochester": {
    title: "Snow Removal Providers in Rochester, MN",
    description: "Professional snow plowing and ice management in Rochester, MN. Find residential and commercial services.",
    about: "As the hub of SE MN, Rochester has many snow removal options. We've curated a list of providers who serve Rochester and the surrounding suburbs. Whether you need a quick plow after a 2-inch snow or full-service removal for a commercial lot, you can find a provider here."
  }
};


export function getCityContent(cityName: string, cityKey: string) {
  return cityContent[cityKey] || {
    title: `Snow Removal in ${cityName}, MN`,
    description: `Find snow removal providers serving ${cityName}, Minnesota. Browse the directory for available local winter services.`,
    about: `Explore snow removal providers serving ${cityName}. Check each listing for service areas, available services, and contact information.`
  };
}
