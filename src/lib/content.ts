export type Category = { title: string; subtitle?: string; image: string };
export type Brand = {
  slug:string; name:string; tagline:string; description:string; logo:string; heroImage:string; catalogueImage?:string;
  features:string[]; rangeTitle:string; categories:Category[]; solutionTitle:string; solutionText:string;
  benefits:string[][]; idealFor:string[]; showcaseImage:string; sideImage:string;
};
const makeCats=(slug:string,names:string[],subs:string[]=[]):Category[]=>names.map((title,i)=>({title,subtitle:subs[i]||'',image:`/images/${slug}-cat-${i+1}.jpg`}));
export const defaultContent = {
  company:{name:'RIDHVICK APPARELS',logoText:'RIDHVICK',tagline:'Complete Apparel Solutions for Institutions & Industries',email:'sales@ridhvickapparels.in',phone:'+91 95001 11321',phone2:'+91 84387 46433',whatsapp:'919500111321',address:'Tamil Nadu, India'},
  navigation:[{label:'Home',href:'/'},{label:'About us',href:'/about'},{label:'Our Products',href:'/brands'},{label:'Uniforms',href:'/uniforms'},{label:'Manufacturing',href:'/manufacturing'},{label:'Product Catalogue',href:'/catalogue'},{label:'Contact us',href:'/contact'}],
  home:{eyebrow:'RIDHVICK APPARELS',title:'Complete Apparel Solutions for Institutions & Industries',subline:'Uniforms  |  Workwear  |  Sportswear  |  Branded Fabrics',heroImage:'/images/home-hero.jpg',factoryImage:'/images/home-factory.jpg',stats:['5 Premium Brands','Complete Apparel Range','In-house Manufacturing','Quality Assured','Sustainable Practices','Trusted by Institutions & Industries'],strengthTitle:'Our Strength',strengthText:'Integrated design, fabric sourcing and manufacturing for large-scale and customized apparel requirements.',brandsIntro:'A specialized portfolio of apparel brands for diverse needs.'},
  brands:[
   {slug:'avro',name:'RIDHVICK UNIFORMS',tagline:'School Uniforms',description:'Complete school apparel solutions – from daily uniforms to sports, house and activity wear.',logo:'R',heroImage:'/images/avro-hero.jpg',features:['Comfort Wear','Durable Fabrics','Breathable & Quick Dry','Colour Fastness','Easy Care'],rangeTitle:'RIDHVICK UNIFORMS Product Range',categories:makeCats('avro',['Complete School Uniforms','Regular Uniforms','T-Shirts','Knitted Skirts','House Uniforms','Track Pants','Sports Uniforms','Sweaters & Knitwear'],['','(Boys & Girls)','(School / Sports / Activity)','(Stretch & Comfort)','(House T-Shirts, Tracks & Sets)','(School & Sports)','(T-Shirts, Shorts, Tracks)','(Pullover / Cardigan)']),solutionTitle:'Complete School Apparel Solutions',solutionText:'A comprehensive range of uniforms, T-shirts, knitted skirts, house uniforms, track pants and activity wear designed for comfort, durability and school identity.',benefits:[['Premium & School-Safe Fabrics','Cotton, Polycotton, Polyester & Performance Knits'],['Durable & Long Lasting','Withstands daily wear and multiple washes'],['Comfort & Mobility','Breathable, stretchable and skin-friendly'],['Customization','School logo, house colours, names and house identity']],idealFor:['Schools (CBSE / State / Matric)','International Schools','Educational Institutions','Sports & Activity Programmes','House & Club Programmes','Events, Tours & Camps'],showcaseImage:'/images/avro-showcase.jpg',sideImage:'/images/avro-side.jpg'},
   {slug:'parque',name:'PARQUE',tagline:'Corporate & Institutional Wear',description:'Professional, durable and customised apparel for workplaces, institutions and organizations.',logo:'P',heroImage:'/images/parque-hero.jpg',features:['Premium Fabrics','All-day Comfort','Breathable & Wickable','Long Lasting','Custom Branding','Easy Care'],rangeTitle:'PARQUE Product Range',categories:makeCats('parque',['Corporate & Institutional Wear','Formal Shirts','Formal Trousers','Corporate Polos','Institutional Uniforms','Jackets & Windcheaters','Vests & Sleeveless Jackets','Activity & Team Wear'],['','(Men & Women)','(Men & Women)','(Branded / Plain)','(Staff / Admin / Security)','(Office / Outdoor)','(Corporate / Utility)','(Corporate / Events)']),solutionTitle:'Complete Corporate Apparel Solutions',solutionText:'A versatile range of professional and institutional apparel that combines a smart look, comfort and durability for modern organizations.',benefits:[['Performance Fabrics','Polyester, Cotton, Poly-Cotton & Blends'],['Professional & Durable','Keeps shape, colour and finish for longer'],['Comfort & Mobility','Breathable, lightweight and all-day wear'],['Brand Customization','Company logo, colours, embroidery & name tags']],idealFor:['Corporate Offices & IT/ITES','Manufacturing & Industrial Units','Hospitals & Healthcare','Hotels & Hospitality','Educational Institutions','Retail & Service Organizations','Events, Teams & Brand Promotions'],showcaseImage:'/images/parque-showcase.jpg',sideImage:'/images/parque-side.jpg'},
   {slug:'weavora',name:'WEAVORA',tagline:'Branded Fabrics',description:'High-quality, reliable and performance fabrics for uniforms, workwear and lifestyle apparel.',logo:'W',heroImage:'/images/weavora-hero.jpg',features:['Wide Fabric Range','Consistent Quality','Colour Fastness','Strength & Durability','Comfort & Breathability','Sustainable Options'],rangeTitle:'WEAVORA Fabric Range',categories:makeCats('weavora',['Premium Uniform Fabrics','Polyester Fabrics','Poly-Cotton Blends','Cotton Rich Fabrics','Performance Knits','Piqué Fabrics','Fleece Fabrics','Technical Fabrics','Eco-Friendly Fabrics'],['','', '', '', '', '', '', '(Moisture-Wicking)','(Recycled / Sustainable)']),solutionTitle:'Fabric Solutions for Every Need',solutionText:'A versatile range of branded fabrics engineered for comfort, durability and performance across industries.',benefits:[['Diverse Fabric Portfolio','Wovens, knits, piqué, fleece and technical textiles'],['Reliable Performance','Long-lasting, colour-retentive and shape-stable'],['Comfort & Functionality','Breathable, lightweight and moisture-wicking options'],['Sustainable Choices','Eco-friendly and recycled fabric options']],idealFor:['School & Institutional Uniforms','Corporate & Workwear','Sports & Activewear','Industrial & Safety Wear','T-Shirts, Polos & Team Wear','Custom & Private Label Apparel'],showcaseImage:'/images/weavora-showcase.jpg',sideImage:'/images/weavora-side.jpg'},
   {slug:'vayro',name:'VAYRO',tagline:'Performance Wear',description:'Active, lightweight and high-performance apparel for everyday movement.',logo:'V',heroImage:'/images/vayro-hero.jpg',features:['Moisture Wicking','Lightweight','Stretch & Flex','Breathable Fabric','Active & Durable'],rangeTitle:'VAYRO Product Range',categories:makeCats('vayro',['Marathon & Running T-Shirts','Performance T-Shirts','Track Pants','Jackets & Windcheaters','Active Polos','Sports Jerseys','Gym & Fitness Wear','Sports Kits'],['','', '', '', '', '', '(Fitness / Active)','(Team Sets)']),solutionTitle:'Marathon & Running T-Shirts',solutionText:'High-performance, breathable and quick-dry T-shirts designed for marathons, running events and fitness communities.',benefits:[['Lightweight & Breathable','Stay cool and dry throughout the run'],['Moisture Wicking','Quickly moves sweat away from the body'],['Performance Fabric','Polyester / Micro Polyester / Dry-Fit for comfort and durability'],['Event Customization','Add event logo, sponsor branding, names and bib-friendly designs']],idealFor:['Marathon Events','Running Clubs','Corporate Run & Fitness Events','Sports Tournaments','Charity & Community Runs','Brand Promotions & Events'],showcaseImage:'/images/vayro-showcase.jpg',sideImage:'/images/vayro-side.jpg'},
   {slug:'crewon',name:'CREWON',tagline:'Industry & Corporate T-Shirts',description:'High-quality, comfortable and durable T-shirts for workplaces, teams and brand promotions.',logo:'C',heroImage:'/images/crewon-hero.jpg',features:['Premium Knit Fabric','Breathable & Quick Dry','Stretch & Flex','Colour Fastness','Easy Care','Long Lasting'],rangeTitle:'CREWON Product Range',categories:makeCats('crewon',['Corporate & Team T-Shirts','Corporate Polos','Industrial T-Shirts','Sports T-Shirts','Hi-Vis T-Shirts','Promotional T-Shirts','Activity T-Shirts','Crew Neck T-Shirts','Performance Tees'],['','(Office & Team)','(Workwear)','(Teams & Events)','(Industrial / Site)','(Branding / Events)','(Training / Camps)','(Daily & Bulk)','(Fitness / Active)']),solutionTitle:'Custom T-Shirt Solutions',solutionText:'Versatile T-shirt solutions crafted for comfort, performance and brand identity across industries.',benefits:[['Performance Fabric','Polyester, Poly-Cotton & Specialty Knits'],['Durable & Colour-Fast','Withstands daily use and multiple washes'],['Comfort & Breathability','Quick-dry, moisture-wicking and breathable'],['Customisation','Logo printing, embroidery, colours and designs']],idealFor:['Corporate Offices & IT/ITES','Manufacturing & Industrial Units','Events, Campaigns & Promotions','Sports Teams & Fitness Clubs','Educational Institutions','NGOs & Community Programs','Retail & Brand Merchandise'],showcaseImage:'/images/crewon-showcase.jpg',sideImage:'/images/crewon-side.jpg'}
  ] as Brand[],
  uniforms:{
   heroTitle:'Uniforms made for',
   heroAccent:'everyday excellence.',
   heroText:'Knitted apparel expertise and a complete range of woven uniforms for schools, colleges and institutions.',
   heroImage:'/images/uniforms-hero.jpg',
   features:[['Knitted Fabric Expertise','Polos, sportswear and active uniforms'],['Comfort-led Design','Breathable, flexible and easy to maintain'],['Durable Construction','Designed for institutional use'],['Manufacturing Partner','From product development to delivery']],
   rangesTitle:'Explore our uniform ranges',
   rangesText:'Two complementary product divisions. One institutional apparel partner.',
   knitted:{title:'Knitted Range',text:'High-performance knitted uniforms designed for comfort, movement and daily wear.',image:'/images/uniforms-knitted.jpg'},
   woven:{title:'Woven Range',text:'A complete selection of woven uniforms for a smart, structured and professional look.',image:'/images/uniforms-woven.jpg'},
   knittedTitle:'Knitted range highlights',
   knittedItems:[
    {title:'Classic Polo Uniform',text:'Premium polo shirts in breathable knitted fabrics for all-day comfort.',image:'/images/uniforms-k1.jpg'},
    {title:'Performance Sports Set',text:'Lightweight, moisture-wicking sports uniforms for active use.',image:'/images/uniforms-k2.jpg'},
    {title:'School Tracksuit',text:'Durable and comfortable tracksuits for sports and daily activities.',image:'/images/uniforms-k3.jpg'},
    {title:'House Colour Polo',text:'House T-shirts in vibrant, long-lasting colours for school events and activities.',image:'/images/uniforms-k4.jpg'}
   ],
   wovenTitle:'Woven uniform categories',
   wovenItems:[
    {title:'Formal Uniform Shirt',text:'School and institutional shirts in comfortable, durable woven fabrics.',image:'/images/uniforms-w1.jpg'},
    {title:'Woven Uniform Bottoms',text:'Trousers and skirts in sturdy, easy-care fabrics for everyday use.',image:'/images/uniforms-w2.jpg'},
    {title:'School Blazer',text:'Smart and well-structured blazers for a formal and premium look.',image:'/images/uniforms-w3.jpg'},
    {title:'Pinafore',text:'Classic pinafores with a neat fit and comfortable wear.',image:'/images/uniforms-w4.jpg'}
   ],
   ctaTitle:'Let’s build your uniform programme.',
   ctaText:'Partner with Ridhvick Uniforms for customised, reliable and scalable uniform solutions for schools, colleges and institutions.'
  },
  about:{
   eyebrow:'About Us',
   title:'Apparel solutions for institutions, industries and brands.',
   paragraphs:['RIDHVICK APPARELS is an apparel partner bringing together product development, fabric sourcing, customisation and manufacturing to deliver dependable apparel solutions.','We work with institutions, industries and brands to create apparel that meets their functional, quality and branding requirements.'],
   heroImage:'/images/about-hero.jpg',
   whatWeDo:['Product Development','Fabric Sourcing','Customisation & Branding','Apparel Manufacturing'],
   whoWeServe:['Educational Institutions','Corporate Organisations','Industries','Private Labels & Emerging Brands'],
   approachTitle:'Our Approach',
   approach:'We focus on product quality, consistent execution and dependable delivery, building long-term partnerships through reliable apparel solutions.'
  },
  manufacturing:{
   heroImage:'/images/about-hero.jpg',
   eyebrow:'RIDHVICK APPARELS · MANUFACTURING',
   heroTitle:'From fabric to finished garment.',
   heroAccent:'One accountable partner.',
   heroText:'Apparel manufacturing and uniform solutions for schools, institutions, businesses and brand partners — from product development through production and packing.',
   proof:['KNITTED & WOVEN','INSTITUTIONAL APPAREL','B2B PARTNERSHIPS'],
   approachTitle:'Manufacturing built around',
   approachAccent:'your requirements.',
   approachText:'Every institutional apparel programme has its own fabric, fit, colour, quantity and delivery requirements. We work with customers to translate those requirements into clear product specifications and a coordinated manufacturing workflow.',
   processTitle:'A connected production process.',
   processText:'From the first material decision to the final packed order.',
   steps:[['Fabric sourcing & development','Material selection, fabric specifications, colour matching and sampling aligned to the intended end use.'],['Pattern making & cutting','Pattern planning, size specifications, marker preparation and controlled fabric cutting for consistent output.'],['Stitching & assembly','Garment construction and assembly across knitted and woven apparel, guided by approved samples and specifications.'],['Finishing & packing','Thread trimming, pressing, folding, size-wise sorting and order-specific packing before dispatch.']],
   capabilitiesTitle:'Capabilities across apparel categories.',
   capabilitiesText:'Our manufacturing focus spans knitted and woven products for institutional and commercial requirements.',
   capabilities:[{title:'Knitted apparel',tags:['Polo T-shirts','Sportswear','Track pants','Sweatshirts','Activewear']},{title:'Woven apparel',tags:['Formal shirts','Trousers','Skirts','Pinafores','Blazers']},{title:'Institutional programmes',tags:['School uniforms','College uniforms','Corporate uniforms','Team apparel','Custom programmes']}],
   qualityTitle:'Consistency is built into every stage.',
   qualityText:'We focus on checking product specifications, measurements, construction details, appearance and packing requirements against the agreed order brief.',
   quality:['Material & shade checks','Measurement verification','Stitching & construction review','Final garment & packing checks'],
   ctaEyebrow:'LET’S BUILD YOUR PROGRAMME',
   ctaTitle:'Have a product brief or bulk requirement?',
   ctaText:'Tell us about the product, estimated quantity, specifications and delivery expectations.',
   note:'Manufacturing capabilities, production volumes, certifications and lead times should be confirmed with the Ridhvick team before being stated as guaranteed commitments.'
  },
  pages:{about:{title:'About Ridhvick Apparels',description:'An apparel partner for institutions, industries and brands. We bring together product development, fabric sourcing, customisation and manufacturing to deliver dependable apparel solutions.'},manufacturing:{title:'Manufacturing',description:'From fabric sourcing and product development to cutting, stitching, finishing and packing, our manufacturing workflow is built for consistent quality and dependable delivery.'},catalogue:{title:'Product Catalogue',description:'Explore our apparel categories across school uniforms, corporate wear, industrial workwear, sportswear, T-shirts and branded fabrics. Select a brand to view its product range.'},contact:{title:'Contact Us',description:'Tell us about your institution, team or apparel requirement. Our team will get back to you with the right product and manufacturing solution.'}}
};
export type SiteContent=typeof defaultContent;

/** Where a brand's page lives. RIDHVICK UNIFORMS (formerly AVRO, slug kept as 'avro') has its own page at /uniforms. */
export const brandHref=(slug:string)=>slug==='avro'?'/uniforms':`/brands/${slug}`;
