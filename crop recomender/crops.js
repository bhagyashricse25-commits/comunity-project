const crops = [
  // Cereals & millets
  { name:"Rice", n:[60,100], p:[35,60], k:[35,45], ph:[5.0,7.8], temp:[20,27], humidity:[80,85], rainfall:[180,300] },
  { name:"Wheat", n:[80,120], p:[30,60], k:[30,45], ph:[6.0,7.5], temp:[10,25], humidity:[50,70], rainfall:[30,100] },
  { name:"Maize", n:[60,100], p:[35,60], k:[15,25], ph:[5.5,7.0], temp:[18,27], humidity:[55,75], rainfall:[60,110] },
  { name:"Jowar", n:[60,100], p:[30,50], k:[20,40], ph:[6.0,8.0], temp:[25,35], humidity:[40,70], rainfall:[40,90] },
  { name:"Bajra", n:[40,80], p:[20,40], k:[20,40], ph:[6.0,8.0], temp:[25,35], humidity:[40,65], rainfall:[30,75] },
  { name:"Ragi", n:[40,80], p:[20,40], k:[20,40], ph:[5.0,7.5], temp:[20,32], humidity:[50,75], rainfall:[50,100] },

  // Pulses
  { name:"Chickpea", n:[20,60], p:[55,80], k:[70,85], ph:[6.0,8.5], temp:[17,21], humidity:[14,20], rainfall:[65,95] },
  { name:"Pigeon Peas", n:[0,40], p:[55,80], k:[15,25], ph:[4.5,7.5], temp:[18,37], humidity:[30,70], rainfall:[90,200] },
  { name:"Mung Bean", n:[0,40], p:[35,60], k:[15,25], ph:[6.2,7.2], temp:[27,30], humidity:[85,90], rainfall:[36,60] },
  { name:"Black Gram", n:[20,60], p:[55,80], k:[15,25], ph:[6.5,7.8], temp:[25,35], humidity:[60,70], rainfall:[60,75] },
  { name:"Lentil", n:[0,40], p:[55,80], k:[15,25], ph:[5.9,7.8], temp:[18,30], humidity:[40,70], rainfall:[35,55] },

  // Oilseeds
  { name:"Groundnut", n:[10,40], p:[30,60], k:[30,60], ph:[5.5,7.0], temp:[22,32], humidity:[50,75], rainfall:[50,125] },
  { name:"Mustard", n:[60,100], p:[30,60], k:[30,50], ph:[6.0,7.5], temp:[10,25], humidity:[40,65], rainfall:[25,60] },
  { name:"Soybean", n:[10,40], p:[40,70], k:[30,60], ph:[6.0,7.5], temp:[20,30], humidity:[60,80], rainfall:[60,120] },
  { name:"Sunflower", n:[60,90], p:[40,70], k:[40,70], ph:[6.0,7.5], temp:[20,30], humidity:[40,65], rainfall:[40,90] },
  { name:"Sesame", n:[30,60], p:[20,40], k:[20,40], ph:[5.5,8.0], temp:[25,35], humidity:[45,70], rainfall:[30,80] },

  // Cash & fibre crops
  { name:"Cotton", n:[100,140], p:[35,60], k:[15,25], ph:[6.0,8.0], temp:[22,26], humidity:[75,85], rainfall:[60,100] },
  { name:"Jute", n:[60,100], p:[35,60], k:[35,45], ph:[6.0,7.5], temp:[23,27], humidity:[70,90], rainfall:[150,200] },
  { name:"Sugarcane", n:[100,140], p:[40,70], k:[50,100], ph:[6.0,7.5], temp:[20,35], humidity:[70,85], rainfall:[100,200] },

  // Plantation crops
  { name:"Tea", n:[100,150], p:[30,60], k:[60,100], ph:[4.5,5.5], temp:[15,28], humidity:[75,90], rainfall:[150,250] },
  { name:"Coffee", n:[80,120], p:[15,40], k:[25,35], ph:[6.0,7.5], temp:[23,28], humidity:[50,70], rainfall:[115,200] },
  { name:"Rubber", n:[40,80], p:[30,50], k:[40,70], ph:[4.5,6.5], temp:[24,32], humidity:[80,95], rainfall:[200,300] },
  { name:"Coconut", n:[0,40], p:[5,30], k:[25,35], ph:[5.5,6.5], temp:[25,30], humidity:[90,100], rainfall:[130,230] },
  { name:"Cashew", n:[40,80], p:[20,40], k:[30,60], ph:[5.0,7.0], temp:[24,34], humidity:[60,85], rainfall:[80,180] },
  { name:"Arecanut", n:[80,120], p:[30,50], k:[100,140], ph:[5.0,6.5], temp:[22,32], humidity:[75,90], rainfall:[150,250] },

  // Spices
  { name:"Turmeric", n:[60,100], p:[40,70], k:[80,120], ph:[5.5,7.5], temp:[20,30], humidity:[70,85], rainfall:[120,250] },
  { name:"Chilli", n:[60,100], p:[40,70], k:[40,80], ph:[6.0,7.5], temp:[20,30], humidity:[60,80], rainfall:[60,120] },
  { name:"Black Pepper", n:[40,80], p:[30,50], k:[60,100], ph:[5.0,6.5], temp:[22,32], humidity:[75,90], rainfall:[150,250] },
  { name:"Ginger", n:[60,100], p:[40,70], k:[80,120], ph:[5.5,6.5], temp:[20,30], humidity:[70,85], rainfall:[150,250] },

  // Vegetables
  { name:"Potato", n:[90,130], p:[60,90], k:[80,120], ph:[5.0,6.5], temp:[15,22], humidity:[70,85], rainfall:[40,100] },
  { name:"Onion", n:[60,100], p:[40,70], k:[50,90], ph:[6.0,7.5], temp:[13,28], humidity:[60,75], rainfall:[30,80] },
  { name:"Tomato", n:[80,120], p:[60,90], k:[60,100], ph:[6.0,7.0], temp:[18,28], humidity:[60,80], rainfall:[50,120] },
  { name:"Brinjal", n:[80,120], p:[50,80], k:[50,90], ph:[5.5,7.0], temp:[20,32], humidity:[60,80], rainfall:[50,120] },
  { name:"Cabbage", n:[90,130], p:[50,80], k:[50,90], ph:[6.0,7.0], temp:[12,24], humidity:[70,90], rainfall:[40,100] },
  { name:"Cauliflower", n:[90,130], p:[50,80], k:[50,90], ph:[6.0,7.0], temp:[12,24], humidity:[70,90], rainfall:[40,100] },
  { name:"Okra", n:[70,110], p:[40,70], k:[40,80], ph:[6.0,7.5], temp:[22,35], humidity:[55,80], rainfall:[60,130] },

  // Fruits
  { name:"Mango", n:[0,40], p:[15,40], k:[25,35], ph:[4.5,7.0], temp:[27,36], humidity:[45,55], rainfall:[90,100] },
  { name:"Banana", n:[80,120], p:[70,95], k:[45,55], ph:[5.5,6.5], temp:[25,30], humidity:[75,85], rainfall:[90,120] },
  { name:"Orange", n:[0,40], p:[5,30], k:[5,15], ph:[6.0,8.0], temp:[10,35], humidity:[90,95], rainfall:[100,120] },
  { name:"Grapes", n:[0,40], p:[120,145], k:[195,205], ph:[5.5,6.5], temp:[8,42], humidity:[80,83], rainfall:[65,75] },
  { name:"Apple", n:[0,40], p:[120,145], k:[195,205], ph:[5.5,6.5], temp:[21,24], humidity:[90,95], rainfall:[100,125] },
  { name:"Papaya", n:[31,70], p:[46,70], k:[45,55], ph:[6.5,7.0], temp:[23,44], humidity:[90,100], rainfall:[40,250] },
  { name:"Pomegranate", n:[0,40], p:[5,30], k:[35,45], ph:[5.6,7.2], temp:[18,25], humidity:[85,95], rainfall:[105,115] },
  { name:"Guava", n:[40,80], p:[20,40], k:[40,70], ph:[5.5,7.5], temp:[22,34], humidity:[55,80], rainfall:[60,150] }
];