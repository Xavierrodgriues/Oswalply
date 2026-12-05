export interface FaqItem {
  question: string;
  answer: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface CatalogCategory {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  range_text: string;
  brand_names: string[];
  browse_items: string[];
  filters: string[];
  why_choose: string;
  faqs: FaqItem[];
  cta_label: string;
  sort_order: number;
}

export interface CatalogRange {
  id: string;
  category_slug: string;
  name: string;
  brand: string | null;
  range_details: string;
  sort_order: number;
}

export interface CatalogProduct {
  id: string;
  slug: string;
  product_code: string;
  name: string;
  brand: string;
  category_slug: string;
  image_url: string;
  key_spec: string;
  overview: string;
  specifications: ProductSpec[];
  filter_attributes: Record<string, string>;
  faqs: FaqItem[];
  sort_order: number;
}

export interface HomePageContent {
  hero_title: string;
  hero_body: string;
  explore_button: string;
  quote_button: string;
  browse_title: string;
  projects_title: string;
  project_types: Array<{ title: string; description: string }>;
  requirements_title: string;
  requirements_body: string;
  requirements_button: string;
}

export interface ProductsPageContent {
  title: string;
  description: string;
  search_placeholder: string;
  empty_title: string;
  empty_description: string;
}

export interface BrandsPageContent {
  title: string;
  description: string;
  button: string;
}

export interface AboutPageContent {
  title: string;
  description: string;
  button: string;
}

export interface EnquiryPageContent {
  title: string;
  description: string;
  fields: {
    name: string;
    mobile: string;
    email: string;
    company: string;
    location: string;
    requirements: string;
    attachment: string;
  };
  submit_button: string;
  success_message: string;
  error_message: string;
  privacy_notice: string;
}

export interface ContactPageContent {
  title: string;
  description: string;
  demo_details?: boolean;
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  hours: string;
  map_url: string;
}

export interface FooterContent {
  description: string;
  links: string[];
  privacy_notice?: string;
}

export const PRODUCT_IMAGE_URL = "/images/oswalply-materials.jpg";

export const FALLBACK_HOME_CONTENT: HomePageContent = {
  hero_title: "From the first sheet to the final fitting",
  hero_body:
    "Explore plywood, boards, decorative surfaces and hardware for homes and commercial interiors. Find the fittings that make a kitchen work, the finish that suits a room and the materials that bring a furniture drawing to life.",
  explore_button: "Explore Products",
  quote_button: "Get a Quote",
  browse_title: "Browse by category",
  projects_title: "What are you working on?",
  project_types: [
    {
      title: "Kitchen renovation",
      description: "Bring your cabinet layout, storage needs and appliance sizes into one enquiry.",
    },
    {
      title: "Custom furniture",
      description:
        "Source boards, decorative finishes and fittings from your furniture drawing or cutting list.",
    },
    {
      title: "Commercial interiors",
      description: "Share a material schedule for your office, showroom or other fit-out.",
    },
  ],
  requirements_title: "Have a drawing or material list?",
  requirements_body:
    "Send us your preferred brands, sizes and quantities. If you’re still deciding, include a sketch, reference photo or drawing so we can understand what you need.",
  requirements_button: "Send Your Requirements",
};

export const FALLBACK_PRODUCTS_CONTENT: ProductsPageContent = {
  title: "Find products for your project",
  description:
    "Browse by category or brand. Open a product to see the information you need to compare options, then enquire about price and availability.",
  search_placeholder: "Search products, brands or model numbers",
  empty_title: "No products match these filters.",
  empty_description: "Try a different search or clear your filters.",
};

export const FALLBACK_BRANDS_CONTENT: BrandsPageContent = {
  title: "Browse the brands behind your project",
  description:
    "Looking for a particular board, fitting, laminate or appliance? Explore our catalogue by brand. If you have a model number or design code, include it in your enquiry.",
  button: "View Products by Brand",
};

export const FALLBACK_ABOUT_CONTENT: AboutPageContent = {
  title: "Materials for homes, furniture and commercial interiors",
  description:
    "Oswalply brings together plywood, boards, decorative surfaces, architectural hardware and kitchen products for homeowners, designers, carpenters and contractors. Whether you’re choosing finishes for one room or sourcing from a detailed material schedule, you can browse by category or brand and send one enquiry for the products you need.",
  button: "Explore the Catalogue",
};

export const FALLBACK_ENQUIRY_CONTENT: EnquiryPageContent = {
  title: "One enquiry for your full material list",
  description:
    "Share your project requirements, whether it’s a single product, a home renovation or a commercial fit-out. Add preferred brands, product codes, sizes and quantities where available.",
  fields: {
    name: "Name",
    mobile: "Mobile Number",
    email: "Email (optional)",
    company: "Company (optional)",
    location: "Project Location",
    requirements: "Requirements",
    attachment: "Upload Material List or Drawing (optional)",
  },
  submit_button: "Request a Quote",
  success_message: "Thank you. Your enquiry has been received.",
  error_message:
    "Your enquiry could not be sent. Please try again or use the contact details on our Contact page.",
  privacy_notice: "Add the client-approved Privacy Policy before collecting enquiry details.",
};

export const FALLBACK_CONTACT_CONTENT: ContactPageContent = {
  title: "Let’s talk about what you need",
  description:
    "Looking for a particular board, finish or fitting? Contact Oswalply with your requirements. If you’re matching an existing product, include a photo or model number.",
  demo_details: true,
  address: "Demo showroom: 14 Design Avenue, Sector 18, Gurugram, Haryana, India",
  phone: "+91 00000 00000",
  whatsapp: "+91 00000 00000",
  email: "hello@oswalply.example",
  hours: "Monday–Saturday, 10:00 am–7:00 pm",
  map_url: "https://maps.google.com/?q=14+Design+Avenue+Sector+18+Gurugram",
};

export const FALLBACK_FOOTER_CONTENT: FooterContent = {
  description:
    "Plywood, decorative surfaces, hardware and kitchen products for residential and commercial interiors.",
  links: ["Products", "Brands", "Project Enquiries", "About Us", "Contact"],
  privacy_notice: "Add the client-approved Privacy Policy before collecting enquiry details.",
};

export const FALLBACK_CATEGORIES: CatalogCategory[] = [
  {
    slug: "plywood-boards",
    title: "Plywood & Boards",
    tagline: "Choose the right board for the job",
    description: "Plywood, MDF and cement sheets for furniture, cabinetry and interior projects.",
    range_text:
      "Browse plywood for furniture and cabinetry, MDF for applications such as painted or routed panels, and cement sheets for projects where the specific product is suitable for the intended installation.",
    brand_names: ["SRG", "Stera", "Reliance Relwood", "Action TESA", "SHERA"],
    browse_items: [],
    filters: ["Board Type", "Brand", "Grade", "Thickness", "Sheet Size"],
    why_choose:
      "Compare plywood, MDF and cement sheets in one catalogue. Send one material list covering board grades, thicknesses and quantities, along with any laminates or fittings you need for the same job.",
    faqs: [
      {
        question: "What details should I send for a plywood quote?",
        answer:
          "Share the application, preferred grade, sheet size, thickness and quantity. Include the brand or product code if it has already been specified.",
      },
      {
        question: "Can I enquire about plywood and MDF together?",
        answer:
          "Yes. Include both in your material list and identify what each board will be used for, such as cabinet bodies, shutters or decorative panels.",
      },
      {
        question: "How do I enquire about cement sheets for my project?",
        answer:
          "Tell us where the sheets will be installed and share any specified thickness or product code. Check the selected sheet’s manufacturer guidance for suitability and installation.",
      },
    ],
    cta_label: "Get a Board Quote",
    sort_order: 1,
  },
  {
    slug: "hardware-accessories",
    title: "Hardware & Accessories",
    tagline: "Make every door and drawer work the way it should",
    description: "Cabinet fittings, locks, handles and hardware for everyday use.",
    range_text:
      "Explore cabinet fittings, drawer hardware, handles, locks and door fittings. Compare dimensions, finish and mounting details to find the right fit for a new installation or replacement.",
    brand_names: ["Hettich", "Ozone", "Kich", "Godrej", "Flora", "Labacha"],
    browse_items: [],
    filters: ["Hardware Type", "Brand", "Finish", "Size", "Application"],
    why_choose:
      "Browse handles and the fittings behind them in the same catalogue. If you’re replacing an existing fitting, you can send photos and measurements with your enquiry.",
    faqs: [
      {
        question: "What should I measure before replacing a handle?",
        answer:
          "Measure from the centre of one screw hole to the centre of the other. Send that measurement with a photo and your preferred finish.",
      },
      {
        question: "Can I enquire about a replacement hinge from a photo?",
        answer:
          "Yes. Include a photo of the hinge with the door open, the brand or model markings if visible, and the door thickness if available.",
      },
      {
        question: "What should I compare when selecting drawer runners?",
        answer:
          "Check cabinet depth, runner length, opening travel, load rating and closing mechanism against the selected model’s specifications.",
      },
    ],
    cta_label: "Enquire About Hardware",
    sort_order: 2,
  },
  {
    slug: "modular-kitchens-appliances",
    title: "Modular Kitchens & Appliances",
    tagline: "Plan a kitchen around how you cook",
    description: "Plan cabinetry, fittings and appliances together.",
    range_text:
      "Explore Sleek modular kitchens by Asian Paints, along with cabinet fittings, storage options and kitchen appliances. Start with the room layout, then consider where you prep, cook and store the things you use most.",
    brand_names: ["Sleek by Asian Paints"],
    browse_items: ["Modular Kitchens", "Storage & Organisers", "Kitchen Hardware", "Appliances"],
    filters: ["Product Type", "Brand", "Cabinet Width", "Finish", "Installation Type"],
    why_choose:
      "Bring your cabinetry, storage and appliance requirements into one enquiry. Share your kitchen plan so you can consider cabinet openings, drawer space and appliance dimensions together.",
    faqs: [
      {
        question: "What should I send for a modular kitchen enquiry?",
        answer:
          "Share a drawing or room measurements, photos if available, preferred finishes and the appliances you plan to use.",
      },
      {
        question: "Can I enquire about fittings for an existing kitchen?",
        answer:
          "Yes. Send cabinet dimensions and photos of the units you want to update, along with the fittings or accessories you’re looking for.",
      },
      {
        question: "When should I select built-in appliances?",
        answer:
          "Shortlist the appliance models before finalising cabinet openings. Check the manufacturer’s installation dimensions, ventilation and access requirements for each model.",
      },
    ],
    cta_label: "Send Your Kitchen Plan",
    sort_order: 3,
  },
  {
    slug: "laminates",
    title: "Laminates",
    tagline: "Find a finish that works with the whole room",
    description: "Explore colours, patterns and textures for furniture and interiors.",
    range_text:
      "Explore laminate colours, patterns and textures for furniture, cabinetry and panelling. Compare a shortlisted sample with your flooring, wall colour and hardware in the room’s lighting.",
    brand_names: [
      "Green",
      "Advance",
      "Century",
      "Overlay",
      "Hom Mica",
      "Leather Art",
      "Euro Pratik",
      "Gloirio",
      "Glo",
    ],
    browse_items: [],
    filters: ["Brand", "Colour", "Pattern", "Finish", "Thickness"],
    why_choose:
      "Compare designs across multiple laminate brands. Send a single enquiry for your shortlisted laminate codes and the boards or fittings you need alongside them.",
    faqs: [
      {
        question: "How do I enquire about a specific laminate?",
        answer:
          "Send the brand, design code, finish and quantity. Include a photo of the sample label if you have one.",
      },
      {
        question: "Can I use the website image to finalise a colour?",
        answer:
          "Use website images to shortlist options. Ask to see a physical sample before finalising, as colour and texture can look different on screen.",
      },
      {
        question: "What information helps when matching an existing laminate?",
        answer:
          "The original brand and design code are the best starting points. Send a close-up photo and mention whether matching the colour, texture or both matters most.",
      },
    ],
    cta_label: "Explore Laminates",
    sort_order: 4,
  },
  {
    slug: "veneers",
    title: "Veneers",
    tagline: "Bring natural wood grain into your interiors",
    description: "Discover natural wood grain for panelling, furniture and feature surfaces.",
    range_text:
      "Explore veneer from Timex, Green and Gracious for furniture, wall panels and feature surfaces. Compare the grain and tone you want, especially across adjacent panels or doors.",
    brand_names: ["Timex", "Green", "Gracious"],
    browse_items: [],
    filters: ["Brand", "Wood Tone", "Grain Pattern", "Sheet Size"],
    why_choose:
      "Compare veneer ranges by grain and tone, then enquire with the panel sizes and layout. For adjoining panels, use the same enquiry to ask about sheet matching.",
    faqs: [
      {
        question: "Will every veneer sheet have the same appearance?",
        answer:
          "Natural wood grain and tone can vary between sheets. If the sheets will sit side by side, ask about matching before finalising your selection.",
      },
      {
        question: "What should I send for a veneer enquiry?",
        answer:
          "Share your preferred tone, grain, panel dimensions and approximate quantity. Include a drawing if the grain needs to run in a particular direction.",
      },
      {
        question: "Can I enquire using a reference photo?",
        answer:
          "Yes. Send the reference and mention which details you like, such as the colour, grain direction or level of variation.",
      },
    ],
    cta_label: "Enquire About Veneers",
    sort_order: 5,
  },
  {
    slug: "soffits-profiles",
    title: "Soffits & Profiles",
    tagline: "Finish the ceiling, the edge and the join",
    description: "Explore soffits and profiles for ceilings, joins and edges.",
    range_text:
      "Explore VOX soffits and Koil profiles for details where surfaces meet or end. Share the installation location and a drawing or photo to help identify the product you need.",
    brand_names: ["VOX", "Koil"],
    browse_items: [],
    filters: ["Product Type", "Brand", "Finish", "Dimensions"],
    why_choose:
      "Browse soffits and profiles together so you can plan what happens at the edge of the installation. Include corners, joins and terminations in your enquiry.",
    faqs: [
      {
        question: "What should I measure for a soffit enquiry?",
        answer:
          "Share the approximate area, the lengths involved and photos or a drawing showing the location and edges.",
      },
      {
        question: "Can I enquire about a profile using a drawing?",
        answer:
          "Yes. Include the profile shape, dimensions and intended finish, and show where it will sit against the adjoining surface.",
      },
      {
        question: "Can I select a soffit or profile for an outdoor location?",
        answer:
          "Tell us whether the location is indoors, sheltered or directly exposed. Check the chosen model’s manufacturer guidance for installation and exposure suitability.",
      },
    ],
    cta_label: "Enquire About Soffits & Profiles",
    sort_order: 6,
  },
  {
    slug: "adhesives-tapes-fasteners",
    title: "Adhesives, Tapes & Fasteners",
    tagline: "Find the right supplies for assembly and fitting",
    description: "Find supplies for furniture assembly and installation.",
    range_text:
      "Browse adhesives, tapes and screws for furniture and interior installation enquiries. Share what you’re joining and where the product will be used so you can compare suitable options.",
    brand_names: ["Pidilite Fevicol", "Astral", "3M", "LP"],
    browse_items: [],
    filters: ["Product Type", "Brand", "Application", "Size or Pack Size"],
    why_choose:
      "Add adhesives, tapes and screws to the same list as your boards and hardware. Include quantities or pack sizes to get a quote that reflects the whole job.",
    faqs: [
      {
        question: "Which adhesive or tape should I enquire about?",
        answer:
          "Tell us which two materials you’re joining, their surface finish and the environment where they’ll be used. Check the selected product’s instructions for compatibility.",
      },
      {
        question: "What details help identify a screw?",
        answer:
          "Send the length, diameter, head type and intended material if known. Include a photo or product code if you’re matching an existing fastener.",
      },
      {
        question: "Can I send a combined requirement for a site?",
        answer:
          "Yes. Include the product codes, required sizes or pack sizes, and quantities in one enquiry.",
      },
    ],
    cta_label: "Get an Installation Supplies Quote",
    sort_order: 7,
  },
  {
    slug: "mattresses",
    title: "Mattresses",
    tagline: "Find the right size and feel for your bed",
    description: "Explore King Koil mattresses by size and comfort preference.",
    range_text:
      "Explore King Koil mattresses by bed dimensions, comfort preference and model. If you’re replacing a mattress, measure inside the bed frame before enquiring.",
    brand_names: ["King Koil"],
    browse_items: [],
    filters: ["Mattress Size", "Comfort Preference", "Model"],
    why_choose:
      "Explore the King Koil range through a dedicated catalogue section. Enquire using your actual bed dimensions and comfort preferences to narrow down the choices.",
    faqs: [
      {
        question: "What measurements should I send?",
        answer:
          "Send the inside length and width of your bed frame. If mattress height matters for your bed design, include that measurement too.",
      },
      {
        question: "How can I compare mattress models?",
        answer:
          "Compare size, height and the manufacturer’s comfort description for each model. Mention whether you prefer a softer or firmer feel when you enquire.",
      },
      {
        question: "Can I ask about a specific King Koil model?",
        answer:
          "Yes. Send the exact model name and bed size so price and availability can be checked for that combination.",
      },
    ],
    cta_label: "Enquire About King Koil Mattresses",
    sort_order: 8,
  },
];

export const FALLBACK_PRODUCTS: CatalogProduct[] = [
  {
    id: "fallback-srg-bwr-19",
    slug: "srg-architectural-bwr-plywood-19mm",
    product_code: "SRG-PLY-19-8X4",
    name: "SRG Architectural BWR Plywood",
    brand: "SRG",
    category_slug: "plywood-boards",
    image_url: PRODUCT_IMAGE_URL,
    key_spec: "BWR Grade • 19 mm • 8 x 4 ft",
    overview:
      "Plywood sheet for residential cabinetry, wardrobe carcasses, and custom furniture fabrication where moisture resistance is required.",
    specifications: [
      { label: "Board Type", value: "Plywood" },
      { label: "Grade", value: "BWR" },
      { label: "Thickness", value: "19 mm" },
      { label: "Sheet Size", value: "8 x 4 ft (2440 x 1220 mm)" },
      {
        label: "Typical Application",
        value: "Cabinet bodies, wardrobes, interior furniture",
      },
    ],
    filter_attributes: {
      "Board Type": "Plywood",
      Brand: "SRG",
      Grade: "BWR",
      Thickness: "19 mm",
      "Sheet Size": "8 x 4 ft",
    },
    faqs: [
      {
        question: "What details should I include when requesting SRG plywood?",
        answer:
          "Share your required thickness, grade, sheet count, and whether sheets are for shutters or carcass work.",
      },
    ],
    sort_order: 1,
  },
  {
    id: "fallback-stera-mr-12",
    slug: "stera-commercial-mr-plywood-12mm",
    product_code: "STR-PLY-12-8X4",
    name: "Stera Interior MR Plywood",
    brand: "Stera",
    category_slug: "plywood-boards",
    image_url: PRODUCT_IMAGE_URL,
    key_spec: "MR Grade • 12 mm • 8 x 4 ft",
    overview:
      "Interior-grade plywood for dry indoor furniture backing, shelving, panelling, and light cabinetry work.",
    specifications: [
      { label: "Board Type", value: "Plywood" },
      { label: "Grade", value: "MR" },
      { label: "Thickness", value: "12 mm" },
      { label: "Sheet Size", value: "8 x 4 ft (2440 x 1220 mm)" },
      {
        label: "Typical Application",
        value: "Interior panelling, dry cabinetry, partitions",
      },
    ],
    filter_attributes: {
      "Board Type": "Plywood",
      Brand: "Stera",
      Grade: "MR",
      Thickness: "12 mm",
      "Sheet Size": "8 x 4 ft",
    },
    faqs: [],
    sort_order: 2,
  },
  {
    id: "fallback-reliance-bwp-18",
    slug: "reliance-relwood-bwp-marine-plywood-18mm",
    product_code: "REL-BWP-18-8X4",
    name: "Reliance Relwood BWP Plywood",
    brand: "Reliance Relwood",
    category_slug: "plywood-boards",
    image_url: PRODUCT_IMAGE_URL,
    key_spec: "BWP Grade • 18 mm • 8 x 4 ft",
    overview:
      "Boiling water proof plywood suited to kitchen base units, utility cabinetry, and humid interior zones.",
    specifications: [
      { label: "Board Type", value: "Plywood" },
      { label: "Grade", value: "BWP" },
      { label: "Thickness", value: "18 mm" },
      { label: "Sheet Size", value: "8 x 4 ft (2440 x 1220 mm)" },
      {
        label: "Typical Application",
        value: "Kitchen carcasses, under-sink cabinets, wet-zone furniture",
      },
    ],
    filter_attributes: {
      "Board Type": "Plywood",
      Brand: "Reliance Relwood",
      Grade: "BWP",
      Thickness: "18 mm",
      "Sheet Size": "8 x 4 ft",
    },
    faqs: [],
    sort_order: 3,
  },
  {
    id: "fallback-tesa-mdf-18",
    slug: "action-tesa-hdhmr-mdf-board-18mm",
    product_code: "TESA-MDF-18-8X4",
    name: "Action TESA Routable MDF Board",
    brand: "Action TESA",
    category_slug: "plywood-boards",
    image_url: PRODUCT_IMAGE_URL,
    key_spec: "Interior MDF • 18 mm • 8 x 4 ft",
    overview:
      "Smooth-faced MDF board suited for painted shutters, CNC-routed decorative panels, and fluted wall elements.",
    specifications: [
      { label: "Board Type", value: "MDF" },
      { label: "Grade", value: "High-Density Interior" },
      { label: "Thickness", value: "18 mm" },
      { label: "Sheet Size", value: "8 x 4 ft (2440 x 1220 mm)" },
      {
        label: "Typical Application",
        value: "Painted shutters, CNC routing, wall panelling",
      },
    ],
    filter_attributes: {
      "Board Type": "MDF",
      Brand: "Action TESA",
      Grade: "High-Density Interior",
      Thickness: "18 mm",
      "Sheet Size": "8 x 4 ft",
    },
    faqs: [
      {
        question: "Can MDF and plywood be combined in one quote?",
        answer:
          "Yes. List both in your material schedule and indicate which sheets are for bodies versus routed or painted shutters.",
      },
    ],
    sort_order: 4,
  },
  {
    id: "fallback-shera-cement-8",
    slug: "shera-fibre-cement-sheet-8mm",
    product_code: "SHR-CEM-08-8X4",
    name: "SHERA Fibre Cement Board",
    brand: "SHERA",
    category_slug: "plywood-boards",
    image_url: PRODUCT_IMAGE_URL,
    key_spec: "Cement Sheet • 8 mm • 8 x 4 ft",
    overview:
      "Fibre cement board for partitions, wall linings, and ceiling applications where manufacturer guidance supports the installation environment.",
    specifications: [
      { label: "Board Type", value: "Cement Sheet" },
      { label: "Grade", value: "Fibre Cement" },
      { label: "Thickness", value: "8 mm" },
      { label: "Sheet Size", value: "8 x 4 ft (2440 x 1220 mm)" },
      {
        label: "Installation Note",
        value: "Verify site exposure against SHERA manufacturer installation guidance",
      },
    ],
    filter_attributes: {
      "Board Type": "Cement Sheet",
      Brand: "SHERA",
      Grade: "Fibre Cement",
      Thickness: "8 mm",
      "Sheet Size": "8 x 4 ft",
    },
    faqs: [],
    sort_order: 5,
  },
  {
    id: "fallback-hettich-hinge",
    slug: "hettich-soft-close-concealed-hinge-110",
    product_code: "HET-HNG-110-SC",
    name: "Hettich Soft-Close Concealed Hinge",
    brand: "Hettich",
    category_slug: "hardware-accessories",
    image_url: PRODUCT_IMAGE_URL,
    key_spec: "Concealed Hinge • Nickel Plated • 35 mm Cup",
    overview:
      "Soft-close cabinet hinge for full-overlay wardrobe and kitchen shutters, supporting controlled closing action.",
    specifications: [
      { label: "Hardware Type", value: "Cabinet Hinge" },
      { label: "Finish", value: "Nickel Plated" },
      { label: "Cup Diameter & Depth", value: "35 mm cup / 11.6 mm depth" },
      { label: "Opening Angle", value: "110°" },
      { label: "Application", value: "Kitchen & wardrobe cabinet doors" },
    ],
    filter_attributes: {
      "Hardware Type": "Cabinet Hinge",
      Brand: "Hettich",
      Finish: "Nickel Plated",
      Size: "35 mm Cup",
      Application: "Cabinet Doors",
    },
    faqs: [
      {
        question: "What information is needed for replacement hinges?",
        answer:
          "Send a photo of the hinge with the door open, visible markings, and door thickness.",
      },
    ],
    sort_order: 6,
  },
  {
    id: "fallback-hettich-runner",
    slug: "hettich-quadro-drawer-runner-500mm",
    product_code: "HET-RUN-500-FE",
    name: "Hettich Full-Extension Drawer Runner",
    brand: "Hettich",
    category_slug: "hardware-accessories",
    image_url: PRODUCT_IMAGE_URL,
    key_spec: "Drawer Runner • Zinc Plated • 500 mm",
    overview:
      "Concealed undermount drawer slide with soft-closing action for deep kitchen drawers and wardrobe organisers.",
    specifications: [
      { label: "Hardware Type", value: "Drawer Runner" },
      { label: "Finish", value: "Zinc Plated Steel" },
      { label: "Runner Length", value: "500 mm" },
      { label: "Extension", value: "Full Extension" },
      { label: "Application", value: "Modular kitchen & wardrobe drawers" },
    ],
    filter_attributes: {
      "Hardware Type": "Drawer Runner",
      Brand: "Hettich",
      Finish: "Zinc Plated Steel",
      Size: "500 mm",
      Application: "Drawers",
    },
    faqs: [],
    sort_order: 7,
  },
  {
    id: "fallback-ozone-lock",
    slug: "ozone-architectural-mortise-lock-set",
    product_code: "OZN-LCK-SS-240",
    name: "Ozone Stainless Steel Mortise Lock Set",
    brand: "Ozone",
    category_slug: "hardware-accessories",
    image_url: PRODUCT_IMAGE_URL,
    key_spec: "Door Lock • Brushed SS • 240 mm Escutcheon",
    overview:
      "Architectural lever handle and mortise lock assembly for interior bedroom and office doors.",
    specifications: [
      { label: "Hardware Type", value: "Door Lock" },
      { label: "Finish", value: "Brushed Stainless Steel" },
      { label: "Fitting Dimensions", value: "240 x 50 mm plate / 85 mm centre" },
      { label: "Door Thickness Range", value: "32–45 mm" },
      { label: "Application", value: "Interior timber & flush doors" },
    ],
    filter_attributes: {
      "Hardware Type": "Door Lock",
      Brand: "Ozone",
      Finish: "Brushed Stainless Steel",
      Size: "240 mm",
      Application: "Interior Doors",
    },
    faqs: [],
    sort_order: 8,
  },
  {
    id: "fallback-kich-handle",
    slug: "kich-cabinet-bar-handle-160mm",
    product_code: "KCH-HDL-160-SS",
    name: "Kich Brushed Steel Cabinet Pull",
    brand: "Kich",
    category_slug: "hardware-accessories",
    image_url: PRODUCT_IMAGE_URL,
    key_spec: "Cabinet Handle • Satin SS • 160 mm C-to-C",
    overview:
      "Linear stainless steel cabinet pull designed for kitchen drawers, tall units, and contemporary wardrobes.",
    specifications: [
      { label: "Hardware Type", value: "Cabinet Handle" },
      { label: "Finish", value: "Satin Stainless Steel" },
      { label: "Centre-to-Centre", value: "160 mm" },
      {
        label: "Overall Length & Projection",
        value: "172 mm length / 32 mm projection",
      },
      { label: "Application", value: "Cabinet shutters & drawers" },
    ],
    filter_attributes: {
      "Hardware Type": "Cabinet Handle",
      Brand: "Kich",
      Finish: "Satin Stainless Steel",
      Size: "160 mm",
      Application: "Cabinet Doors",
    },
    faqs: [],
    sort_order: 9,
  },
  {
    id: "fallback-godrej-lock",
    slug: "godrej-cam-lock-wardrobe-22mm",
    product_code: "GDR-LCK-CAM-22",
    name: "Godrej Multi-Purpose Wardrobe Lock",
    brand: "Godrej",
    category_slug: "hardware-accessories",
    image_url: PRODUCT_IMAGE_URL,
    key_spec: "Cabinet Lock • Bright Chrome • 22 mm Barrel",
    overview:
      "Keyed cylinder cabinet lock for residential wardrobes, office pedestals, and storage cupboards.",
    specifications: [
      { label: "Hardware Type", value: "Cabinet Lock" },
      { label: "Finish", value: "Bright Chrome" },
      { label: "Barrel Size", value: "22 mm" },
      { label: "Panel Thickness", value: "Up to 19 mm" },
      { label: "Application", value: "Wardrobes & office drawers" },
    ],
    filter_attributes: {
      "Hardware Type": "Cabinet Lock",
      Brand: "Godrej",
      Finish: "Bright Chrome",
      Size: "22 mm",
      Application: "Drawers",
    },
    faqs: [],
    sort_order: 10,
  },
  {
    id: "fallback-flora-handle",
    slug: "flora-antique-brass-profile-handle-128mm",
    product_code: "FLR-HDL-128-AB",
    name: "Flora Edge Profile Cabinet Handle",
    brand: "Flora",
    category_slug: "hardware-accessories",
    image_url: PRODUCT_IMAGE_URL,
    key_spec: "Cabinet Handle • Matte Black • 128 mm C-to-C",
    overview:
      "Minimalist cabinet handle for modern shutter fronts where clean edge alignment is desired.",
    specifications: [
      { label: "Hardware Type", value: "Cabinet Handle" },
      { label: "Finish", value: "Matte Black" },
      { label: "Centre-to-Centre", value: "128 mm" },
      { label: "Projection", value: "28 mm" },
      { label: "Application", value: "Cabinet shutters & drawers" },
    ],
    filter_attributes: {
      "Hardware Type": "Cabinet Handle",
      Brand: "Flora",
      Finish: "Matte Black",
      Size: "128 mm",
      Application: "Cabinet Doors",
    },
    faqs: [],
    sort_order: 11,
  },
  {
    id: "fallback-labacha-handle",
    slug: "labacha-knurled-cabinet-handle-224mm",
    product_code: "LBC-HDL-224-BG",
    name: "Labacha Architectural Bar Handle",
    brand: "Labacha",
    category_slug: "hardware-accessories",
    image_url: PRODUCT_IMAGE_URL,
    key_spec: "Cabinet Handle • Brushed Gold • 224 mm C-to-C",
    overview:
      "Long-span architectural cabinet pull for tall wardrobe doors and wide kitchen pantry shutters.",
    specifications: [
      { label: "Hardware Type", value: "Cabinet Handle" },
      { label: "Finish", value: "Brushed Gold" },
      { label: "Centre-to-Centre", value: "224 mm" },
      { label: "Overall Length", value: "240 mm" },
      { label: "Application", value: "Wardrobes & tall units" },
    ],
    filter_attributes: {
      "Hardware Type": "Cabinet Handle",
      Brand: "Labacha",
      Finish: "Brushed Gold",
      Size: "224 mm",
      Application: "Cabinet Doors",
    },
    faqs: [],
    sort_order: 12,
  },
  {
    id: "fallback-sleek-kitchen",
    slug: "sleek-l-shape-modular-kitchen-system",
    product_code: "SLK-KIT-MOD-01",
    name: "Sleek Modular Kitchen Cabinetry System",
    brand: "Sleek by Asian Paints",
    category_slug: "modular-kitchens-appliances",
    image_url: PRODUCT_IMAGE_URL,
    key_spec: "Modular Kitchens • 600 mm Module • Matte Laminate",
    overview:
      "Configurable base, wall, and tall kitchen cabinetry engineered around your room layout, prep zones, and storage needs.",
    specifications: [
      { label: "Product Type", value: "Modular Kitchens" },
      { label: "Cabinet Width", value: "600 mm standard module" },
      { label: "Finish", value: "Matte Laminate" },
      { label: "Installation Type", value: "Factory-Finished Modular" },
      {
        label: "Planning Note",
        value: "Share room dimensions & appliance shortlist prior to finalisation",
      },
    ],
    filter_attributes: {
      "Product Type": "Modular Kitchens",
      Brand: "Sleek by Asian Paints",
      "Cabinet Width": "600 mm",
      Finish: "Matte Laminate",
      "Installation Type": "Modular System",
    },
    faqs: [],
    sort_order: 13,
  },
  {
    id: "fallback-sleek-pantry",
    slug: "sleek-tall-pantry-pullout-organiser",
    product_code: "SLK-ORG-PNT-300",
    name: "Tall Pantry Pull-Out Organiser",
    brand: "Sleek by Asian Paints",
    category_slug: "modular-kitchens-appliances",
    image_url: PRODUCT_IMAGE_URL,
    key_spec: "Storage & Organisers • 300 mm Cabinet • Anthracite",
    overview:
      "Multi-tier pull-out larder basket system that keeps dry groceries visible and accessible inside narrow tall cabinets.",
    specifications: [
      { label: "Product Type", value: "Storage & Organisers" },
      { label: "Cabinet Width", value: "300 mm" },
      { label: "Finish", value: "Anthracite Grey" },
      { label: "Installation Type", value: "Cabinet-Integrated" },
      { label: "Minimum Internal Depth", value: "500 mm" },
    ],
    filter_attributes: {
      "Product Type": "Storage & Organisers",
      Brand: "Sleek by Asian Paints",
      "Cabinet Width": "300 mm",
      Finish: "Anthracite Grey",
      "Installation Type": "Cabinet-Integrated",
    },
    faqs: [],
    sort_order: 14,
  },
  {
    id: "fallback-sleek-corner",
    slug: "sleek-corner-carousel-kitchen-hardware",
    product_code: "SLK-KHW-CRN-900",
    name: "Blind Corner Swing-Out Hardware Unit",
    brand: "Sleek by Asian Paints",
    category_slug: "modular-kitchens-appliances",
    image_url: PRODUCT_IMAGE_URL,
    key_spec: "Kitchen Hardware • 900 mm Corner • Chrome & Grey",
    overview:
      "Articulated swing-out tray system to bring deep corner cabinet storage out into clear reach.",
    specifications: [
      { label: "Product Type", value: "Kitchen Hardware" },
      { label: "Cabinet Width", value: "900 mm" },
      { label: "Finish", value: "Chrome & Slate Grey" },
      { label: "Installation Type", value: "Cabinet-Integrated" },
      { label: "Door Opening Required", value: "450 mm minimum shutter width" },
    ],
    filter_attributes: {
      "Product Type": "Kitchen Hardware",
      Brand: "Sleek by Asian Paints",
      "Cabinet Width": "900 mm",
      Finish: "Chrome & Slate Grey",
      "Installation Type": "Cabinet-Integrated",
    },
    faqs: [],
    sort_order: 15,
  },
  {
    id: "fallback-sleek-appliance",
    slug: "sleek-built-in-hob-chimney-appliance-unit",
    product_code: "SLK-APP-600-BI",
    name: "Built-In Hob & Chimney Kitchen Pair",
    brand: "Sleek by Asian Paints",
    category_slug: "modular-kitchens-appliances",
    image_url: PRODUCT_IMAGE_URL,
    key_spec: "Appliances • 600 mm Width • Black Glass",
    overview:
      "Built-in cooking hob and matching hood assembly coordinated with standard modular chimney and counter cut-outs.",
    specifications: [
      { label: "Product Type", value: "Appliances" },
      { label: "Cabinet Width", value: "600 mm" },
      { label: "Finish", value: "Black Toughened Glass" },
      { label: "Installation Type", value: "Built-In" },
      {
        label: "Cut-Out Dimensions",
        value: "Confirm exact model cut-out & ducting clearances before counter cutting",
      },
    ],
    filter_attributes: {
      "Product Type": "Appliances",
      Brand: "Sleek by Asian Paints",
      "Cabinet Width": "600 mm",
      Finish: "Black Glass",
      "Installation Type": "Built-In",
    },
    faqs: [],
    sort_order: 16,
  },
  {
    id: "fallback-green-lam",
    slug: "green-matte-sage-architectural-laminate",
    product_code: "GRN-LAM-1042-MT",
    name: "Green Matte Sage Solid Laminate",
    brand: "Green",
    category_slug: "laminates",
    image_url: PRODUCT_IMAGE_URL,
    key_spec: "Solid Sage • Matte Suede • 1.0 mm",
    overview:
      "Soft architectural sage-green decorative laminate suited to kitchen shutters, study desks, and wardrobe fronts.",
    specifications: [
      { label: "Design Code", value: "GRN-LAM-1042-MT" },
      { label: "Colour", value: "Sage Green" },
      { label: "Pattern", value: "Solid" },
      { label: "Finish", value: "Matte" },
      { label: "Thickness", value: "1.0 mm" },
    ],
    filter_attributes: {
      Brand: "Green",
      Colour: "Sage Green",
      Pattern: "Solid",
      Finish: "Matte",
      Thickness: "1.0 mm",
    },
    faqs: [
      {
        question: "Should I view a physical swatch before ordering GRN-LAM-1042-MT?",
        answer:
          "Yes. Screen renders can shift slightly under warm or cool lighting; always compare a physical sample in the room.",
      },
    ],
    sort_order: 17,
  },
  {
    id: "fallback-advance-lam",
    slug: "advance-warm-oak-woodgrain-laminate",
    product_code: "ADV-LAM-2108-TX",
    name: "Advance Warm Oak Woodgrain Laminate",
    brand: "Advance",
    category_slug: "laminates",
    image_url: PRODUCT_IMAGE_URL,
    key_spec: "Warm Oak • Textured Grain • 1.0 mm",
    overview:
      "Natural-look oak woodgrain decorative laminate for furniture surfaces, open shelving, and wardrobe shutters.",
    specifications: [
      { label: "Design Code", value: "ADV-LAM-2108-TX" },
      { label: "Colour", value: "Warm Oak" },
      { label: "Pattern", value: "Woodgrain" },
      { label: "Finish", value: "Textured" },
      { label: "Thickness", value: "1.0 mm" },
    ],
    filter_attributes: {
      Brand: "Advance",
      Colour: "Warm Oak",
      Pattern: "Woodgrain",
      Finish: "Textured",
      Thickness: "1.0 mm",
    },
    faqs: [],
    sort_order: 18,
  },
  {
    id: "fallback-century-lam",
    slug: "century-alabaster-matte-laminate",
    product_code: "CNT-LAM-3015-SF",
    name: "Century Alabaster Silk Laminate",
    brand: "Century",
    category_slug: "laminates",
    image_url: PRODUCT_IMAGE_URL,
    key_spec: "Alabaster White • Silk Matte • 1.0 mm",
    overview:
      "Clean neutral off-white laminate that pairs naturally with timber veneers, stone counters, and brushed hardware.",
    specifications: [
      { label: "Design Code", value: "CNT-LAM-3015-SF" },
      { label: "Colour", value: "Alabaster White" },
      { label: "Pattern", value: "Solid" },
      { label: "Finish", value: "Matte" },
      { label: "Thickness", value: "1.0 mm" },
    ],
    filter_attributes: {
      Brand: "Century",
      Colour: "Alabaster White",
      Pattern: "Solid",
      Finish: "Matte",
      Thickness: "1.0 mm",
    },
    faqs: [],
    sort_order: 19,
  },
  {
    id: "fallback-overlay-lam",
    slug: "overlay-charcoal-concrete-laminate",
    product_code: "OVL-LAM-4402-ST",
    name: "Overlay Charcoal Stone Laminate",
    brand: "Overlay",
    category_slug: "laminates",
    image_url: PRODUCT_IMAGE_URL,
    key_spec: "Charcoal Grey • Stone Texture • 1.0 mm",
    overview:
      "Deep charcoal mineral-textured laminate for tall cabinetry, feature counters, and commercial reception desks.",
    specifications: [
      { label: "Design Code", value: "OVL-LAM-4402-ST" },
      { label: "Colour", value: "Charcoal Grey" },
      { label: "Pattern", value: "Stone" },
      { label: "Finish", value: "Textured" },
      { label: "Thickness", value: "1.0 mm" },
    ],
    filter_attributes: {
      Brand: "Overlay",
      Colour: "Charcoal Grey",
      Pattern: "Stone",
      Finish: "Textured",
      Thickness: "1.0 mm",
    },
    faqs: [],
    sort_order: 20,
  },
  {
    id: "fallback-hom-lam",
    slug: "hom-mica-linen-fabric-laminate",
    product_code: "HOM-LAM-5120-FB",
    name: "Hom Mica Woven Linen Laminate",
    brand: "Hom Mica",
    category_slug: "laminates",
    image_url: PRODUCT_IMAGE_URL,
    key_spec: "Warm Sand • Fabric Weave • 0.8 mm",
    overview:
      "Subtle woven-linen patterned inner and outer laminate suited to wardrobe interiors and bedroom cabinetry.",
    specifications: [
      { label: "Design Code", value: "HOM-LAM-5120-FB" },
      { label: "Colour", value: "Warm Sand" },
      { label: "Pattern", value: "Fabric" },
      { label: "Finish", value: "Textured" },
      { label: "Thickness", value: "0.8 mm" },
    ],
    filter_attributes: {
      Brand: "Hom Mica",
      Colour: "Warm Sand",
      Pattern: "Fabric",
      Finish: "Textured",
      Thickness: "0.8 mm",
    },
    faqs: [],
    sort_order: 21,
  },
  {
    id: "fallback-leather-art-lam",
    slug: "leather-art-espresso-tactile-laminate",
    product_code: "LRT-LAM-6088-LT",
    name: "Leather Art Espresso Tactile Laminate",
    brand: "Leather Art",
    category_slug: "laminates",
    image_url: PRODUCT_IMAGE_URL,
    key_spec: "Espresso Brown • Leather Grain • 1.25 mm",
    overview:
      "Embossed leather-effect decorative sheet for walk-in wardrobes, headboard panelling, and study cabinetry.",
    specifications: [
      { label: "Design Code", value: "LRT-LAM-6088-LT" },
      { label: "Colour", value: "Espresso Brown" },
      { label: "Pattern", value: "Textured Solid" },
      { label: "Finish", value: "Textured" },
      { label: "Thickness", value: "1.25 mm" },
    ],
    filter_attributes: {
      Brand: "Leather Art",
      Colour: "Espresso Brown",
      Pattern: "Textured Solid",
      Finish: "Textured",
      Thickness: "1.25 mm",
    },
    faqs: [],
    sort_order: 22,
  },
  {
    id: "fallback-euro-pratik-lam",
    slug: "euro-pratik-fluted-walnut-laminate",
    product_code: "EPK-LAM-7210-FL",
    name: "Euro Pratik Architectural Laminate",
    brand: "Euro Pratik",
    category_slug: "laminates",
    image_url: PRODUCT_IMAGE_URL,
    key_spec: "Smoked Walnut • Satin Wood • 1.0 mm",
    overview:
      "Contemporary decorative surface sheet tailored for statement TV units, commercial panelling, and bar fronts.",
    specifications: [
      { label: "Design Code", value: "EPK-LAM-7210-FL" },
      { label: "Colour", value: "Smoked Walnut" },
      { label: "Pattern", value: "Woodgrain" },
      { label: "Finish", value: "Satin" },
      { label: "Thickness", value: "1.0 mm" },
    ],
    filter_attributes: {
      Brand: "Euro Pratik",
      Colour: "Smoked Walnut",
      Pattern: "Woodgrain",
      Finish: "Satin",
      Thickness: "1.0 mm",
    },
    faqs: [],
    sort_order: 23,
  },
  {
    id: "fallback-gloirio-lam",
    slug: "gloirio-high-gloss-ivory-laminate",
    product_code: "GLR-LAM-8104-HG",
    name: "Gloirio High-Gloss Ivory Laminate",
    brand: "Gloirio",
    category_slug: "laminates",
    image_url: PRODUCT_IMAGE_URL,
    key_spec: "Warm Ivory • High Gloss • 1.0 mm",
    overview:
      "Reflective gloss decorative laminate designed for upper kitchen shutters and compact bright rooms.",
    specifications: [
      { label: "Design Code", value: "GLR-LAM-8104-HG" },
      { label: "Colour", value: "Warm Ivory" },
      { label: "Pattern", value: "Solid" },
      { label: "Finish", value: "Gloss" },
      { label: "Thickness", value: "1.0 mm" },
    ],
    filter_attributes: {
      Brand: "Gloirio",
      Colour: "Warm Ivory",
      Pattern: "Solid",
      Finish: "Gloss",
      Thickness: "1.0 mm",
    },
    faqs: [],
    sort_order: 24,
  },
  {
    id: "fallback-glo-lam",
    slug: "glo-slate-matt-laminate",
    product_code: "GLO-LAM-9031-MT",
    name: "Glo Slate Grey Laminate",
    brand: "Glo",
    category_slug: "laminates",
    image_url: PRODUCT_IMAGE_URL,
    key_spec: "Slate Grey • Smooth Matte • 1.0 mm",
    overview:
      "Balanced mid-grey matte laminate suited to office workstations, study cabinetry, and utility rooms.",
    specifications: [
      { label: "Design Code", value: "GLO-LAM-9031-MT" },
      { label: "Colour", value: "Slate Grey" },
      { label: "Pattern", value: "Solid" },
      { label: "Finish", value: "Matte" },
      { label: "Thickness", value: "1.0 mm" },
    ],
    filter_attributes: {
      Brand: "Glo",
      Colour: "Slate Grey",
      Pattern: "Solid",
      Finish: "Matte",
      Thickness: "1.0 mm",
    },
    faqs: [],
    sort_order: 25,
  },
  {
    id: "fallback-timex-veneer",
    slug: "timex-white-oak-crown-veneer",
    product_code: "TMX-VEN-OAK-8X4",
    name: "Timex Natural White Oak Veneer",
    brand: "Timex",
    category_slug: "veneers",
    image_url: PRODUCT_IMAGE_URL,
    key_spec: "Light Natural • Crown Cut • 8 x 4 ft",
    overview:
      "Natural white oak veneer sheet suited for residential wall panelling, dining tables, and bespoke wardrobe doors.",
    specifications: [
      { label: "Wood Tone", value: "Light Natural" },
      { label: "Grain Pattern", value: "Crown Cut" },
      { label: "Sheet Size", value: "8 x 4 ft (2440 x 1220 mm)" },
      {
        label: "Matching Note",
        value: "Request sequence-matched sheets when covering adjacent panels",
      },
    ],
    filter_attributes: {
      Brand: "Timex",
      "Wood Tone": "Light Natural",
      "Grain Pattern": "Crown Cut",
      "Sheet Size": "8 x 4 ft",
    },
    faqs: [],
    sort_order: 26,
  },
  {
    id: "fallback-green-veneer",
    slug: "green-american-walnut-straight-veneer",
    product_code: "GRN-VEN-WAL-8X4",
    name: "Green American Walnut Veneer",
    brand: "Green",
    category_slug: "veneers",
    image_url: PRODUCT_IMAGE_URL,
    key_spec: "Deep Walnut • Straight Grain • 8 x 4 ft",
    overview:
      "Rich walnut wood veneer with directional straight grain for executive rooms, feature walls, and architectural doors.",
    specifications: [
      { label: "Wood Tone", value: "Deep Walnut" },
      { label: "Grain Pattern", value: "Straight Grain" },
      { label: "Sheet Size", value: "8 x 4 ft (2440 x 1220 mm)" },
      {
        label: "Matching Note",
        value: "Indicate vertical or horizontal grain direction on your drawing",
      },
    ],
    filter_attributes: {
      Brand: "Green",
      "Wood Tone": "Deep Walnut",
      "Grain Pattern": "Straight Grain",
      "Sheet Size": "8 x 4 ft",
    },
    faqs: [],
    sort_order: 27,
  },
  {
    id: "fallback-gracious-veneer",
    slug: "gracious-burma-teak-veneer",
    product_code: "GRC-VEN-TEK-8X4",
    name: "Gracious Warm Teak Veneer",
    brand: "Gracious",
    category_slug: "veneers",
    image_url: PRODUCT_IMAGE_URL,
    key_spec: "Warm Honey • Quarter Cut • 8 x 4 ft",
    overview:
      "Classic warm teak veneer sheet for living room panelling, pooja units, and main door finishes.",
    specifications: [
      { label: "Wood Tone", value: "Warm Honey" },
      { label: "Grain Pattern", value: "Quarter Cut" },
      { label: "Sheet Size", value: "8 x 4 ft (2440 x 1220 mm)" },
      {
        label: "Matching Note",
        value: "Ask for batch matching across multi-panel installations",
      },
    ],
    filter_attributes: {
      Brand: "Gracious",
      "Wood Tone": "Warm Honey",
      "Grain Pattern": "Quarter Cut",
      "Sheet Size": "8 x 4 ft",
    },
    faqs: [],
    sort_order: 28,
  },
  {
    id: "fallback-vox-soffit",
    slug: "vox-infratop-ceiling-soffit-panel",
    product_code: "VOX-SOF-2700-OAK",
    name: "VOX Ceiling & Eave Soffit Panel",
    brand: "VOX",
    category_slug: "soffits-profiles",
    image_url: PRODUCT_IMAGE_URL,
    key_spec: "Soffits • Winchester Oak • 2700 x 300 mm",
    overview:
      "Interlocking soffit panel for sheltered ceilings, balcony undersides, and architectural eaves with matching trim profiles.",
    specifications: [
      { label: "Product Type", value: "Soffits" },
      { label: "Finish", value: "Winchester Oak" },
      { label: "Panel Dimensions", value: "2700 x 300 mm" },
      {
        label: "Exposure Guidance",
        value: "Verify indoor, sheltered, or outdoor suitability with VOX specs",
      },
    ],
    filter_attributes: {
      "Product Type": "Soffits",
      Brand: "VOX",
      Finish: "Winchester Oak",
      Dimensions: "2700 x 300 mm",
    },
    faqs: [],
    sort_order: 29,
  },
  {
    id: "fallback-koil-profile",
    slug: "koil-aluminium-edge-join-profile",
    product_code: "KOL-PRF-3000-BLK",
    name: "Koil Architectural Edge & Join Profile",
    brand: "Koil",
    category_slug: "soffits-profiles",
    image_url: PRODUCT_IMAGE_URL,
    key_spec: "Profiles • Anodised Black • 3000 mm Length",
    overview:
      "Precision metal trim profile for clean panel terminations, corner transitions, and recessed shadow gaps.",
    specifications: [
      { label: "Product Type", value: "Profiles" },
      { label: "Finish", value: "Anodised Matte Black" },
      { label: "Profile Length", value: "3000 mm" },
      { label: "Section", value: "18 mm panel edge / shadow trim" },
    ],
    filter_attributes: {
      "Product Type": "Profiles",
      Brand: "Koil",
      Finish: "Anodised Matte Black",
      Dimensions: "3000 mm",
    },
    faqs: [],
    sort_order: 30,
  },
  {
    id: "fallback-fevicol",
    slug: "pidilite-fevicol-marine-wood-adhesive",
    product_code: "PDL-FEV-MRN-5KG",
    name: "Pidilite Fevicol Woodworking Adhesive",
    brand: "Pidilite Fevicol",
    category_slug: "adhesives-tapes-fasteners",
    image_url: PRODUCT_IMAGE_URL,
    key_spec: "Adhesive • Plywood & Laminate • 5 kg Bucket",
    overview:
      "Woodworking adhesive for bonding laminates, veneers, and timber joints across residential and commercial furniture work.",
    specifications: [
      { label: "Product Type", value: "Adhesive" },
      { label: "Application", value: "Wood & Laminate Bonding" },
      { label: "Pack Size", value: "5 kg" },
      {
        label: "Usage Note",
        value: "Follow Pidilite surface prep & pressing time instructions",
      },
    ],
    filter_attributes: {
      "Product Type": "Adhesive",
      Brand: "Pidilite Fevicol",
      Application: "Wood & Laminate Bonding",
      "Size or Pack Size": "5 kg",
    },
    faqs: [],
    sort_order: 31,
  },
  {
    id: "fallback-astral",
    slug: "astral-interior-bonding-adhesive",
    product_code: "AST-ADH-STD-1KG",
    name: "Astral Interior Assembly Adhesive",
    brand: "Astral",
    category_slug: "adhesives-tapes-fasteners",
    image_url: PRODUCT_IMAGE_URL,
    key_spec: "Adhesive • Interior Assembly • 1 kg Pack",
    overview:
      "Assembly adhesive range for interior trims, panelling, and site bonding requirements.",
    specifications: [
      { label: "Product Type", value: "Adhesive" },
      { label: "Application", value: "General Interior Bonding" },
      { label: "Pack Size", value: "1 kg" },
      {
        label: "Usage Note",
        value: "Confirm substrate compatibility prior to site application",
      },
    ],
    filter_attributes: {
      "Product Type": "Adhesive",
      Brand: "Astral",
      Application: "General Interior Bonding",
      "Size or Pack Size": "1 kg",
    },
    faqs: [],
    sort_order: 32,
  },
  {
    id: "fallback-3m-tape",
    slug: "3m-vhb-double-sided-mounting-tape",
    product_code: "3M-TAP-VHB-19MM",
    name: "3M High-Bond Double-Sided Tape",
    brand: "3M",
    category_slug: "adhesives-tapes-fasteners",
    image_url: PRODUCT_IMAGE_URL,
    key_spec: "Tape • Mirror & Trim Mounting • 19 mm x 5 m",
    overview:
      "High-strength acrylic foam mounting tape for trim profiles, decorative inlays, and mirror backing.",
    specifications: [
      { label: "Product Type", value: "Tape" },
      { label: "Application", value: "Trim & Mirror Mounting" },
      { label: "Roll Size", value: "19 mm x 5 m" },
      {
        label: "Usage Note",
        value: "Clean & prime smooth surfaces per 3M guidelines",
      },
    ],
    filter_attributes: {
      "Product Type": "Tape",
      Brand: "3M",
      Application: "Trim & Mirror Mounting",
      "Size or Pack Size": "19 mm x 5 m",
    },
    faqs: [],
    sort_order: 33,
  },
  {
    id: "fallback-lp-screws",
    slug: "lp-csk-wood-cabinet-screws-38mm",
    product_code: "LP-SCR-CSK-38",
    name: "LP Countersunk Wood & Hardware Screws",
    brand: "LP",
    category_slug: "adhesives-tapes-fasteners",
    image_url: PRODUCT_IMAGE_URL,
    key_spec: "Screws • 38 mm x 4 mm • Box of 500",
    overview:
      "Countersunk fasteners for cabinet assembly, hinge plate fixing, and plywood joinery.",
    specifications: [
      { label: "Product Type", value: "Screws" },
      { label: "Application", value: "Cabinetry & Hinge Fixing" },
      { label: "Size & Pack", value: "38 mm x 4 mm (Box of 500)" },
      { label: "Head Type", value: "Countersunk Pozi / Phillips" },
    ],
    filter_attributes: {
      "Product Type": "Screws",
      Brand: "LP",
      Application: "Cabinetry & Hinge Fixing",
      "Size or Pack Size": "38 mm (Box of 500)",
    },
    faqs: [],
    sort_order: 34,
  },
  {
    id: "fallback-kk-queen",
    slug: "king-koil-orthopaedic-firm-queen-mattress",
    product_code: "KKL-MAT-ORT-QN",
    name: "King Koil Posture Support Mattress",
    brand: "King Koil",
    category_slug: "mattresses",
    image_url: PRODUCT_IMAGE_URL,
    key_spec: "Queen (78 x 60 in) • Firm Support • 8 in Height",
    overview:
      "Supportive King Koil mattress designed for balanced spinal alignment with structured edge support.",
    specifications: [
      { label: "Model", value: "Posture Support" },
      { label: "Mattress Size", value: "Queen (78 x 60 in)" },
      { label: "Comfort Preference", value: "Firm" },
      { label: "Height", value: "8 inches" },
      {
        label: "Sizing Tip",
        value: "Measure inside your bed frame length & width before ordering",
      },
    ],
    filter_attributes: {
      Brand: "King Koil",
      "Mattress Size": "Queen (78 x 60 in)",
      "Comfort Preference": "Firm",
      Model: "Posture Support",
    },
    faqs: [],
    sort_order: 35,
  },
  {
    id: "fallback-kk-king",
    slug: "king-koil-plush-comfort-king-mattress",
    product_code: "KKL-MAT-PLS-KG",
    name: "King Koil Plush Comfort Mattress",
    brand: "King Koil",
    category_slug: "mattresses",
    image_url: PRODUCT_IMAGE_URL,
    key_spec: "King (78 x 72 in) • Medium-Soft • 10 in Height",
    overview: "Cushioned surface comfort paired with zoned coil support for master bedroom frames.",
    specifications: [
      { label: "Model", value: "Plush Comfort" },
      { label: "Mattress Size", value: "King (78 x 72 in)" },
      { label: "Comfort Preference", value: "Medium-Soft" },
      { label: "Height", value: "10 inches" },
      {
        label: "Sizing Tip",
        value: "Include desired mattress height if matching headboard clearance",
      },
    ],
    filter_attributes: {
      Brand: "King Koil",
      "Mattress Size": "King (78 x 72 in)",
      "Comfort Preference": "Medium-Soft",
      Model: "Plush Comfort",
    },
    faqs: [],
    sort_order: 36,
  },
];
