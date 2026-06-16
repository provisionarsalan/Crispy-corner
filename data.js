// ─── DEFAULT DATA ─────────────────────────────────────────────────────────────

export const DEFAULT_BRANCHES = [
  { id: "b1", name: "Branch 1 – Jhangi Syedan", address: "Shop #B-1, Alqaim Plaza Near Taqreeb Marquee, Jhangi Syedan, Islamabad", phone: "0330-6663789", email: "", hours: "11:00 AM – 3:00 AM", status: "open" },
  { id: "b2", name: "Branch 2 – H-13", address: "Shop #2, Dawood Plaza, Main H-13 Road, Islamabad", phone: "0330-5363789", email: "", hours: "11:00 AM – 3:00 AM", status: "open" },
  { id: "b3", name: "Branch 3 – G-13", address: "Shop #2, Near Capital Hospital, G-13, Islamabad", phone: "0305-5058633", email: "", hours: "11:00 AM – 3:00 AM", status: "open" },
];

export const DEFAULT_CATEGORIES = ["Deals", "Pizza", "Burgers", "Fried Chicken", "Shawarma", "Fries", "Rolls & Wraps", "Pasta", "Drinks"];

const BASE_ITEMS = [
  { id: "d1", cat: "Deals",         name: "Bumper Deal B1",        desc: "1 Chicken Burger + Fries + 1 Drink",                                          price: 450,  badge: "🔥 Best Seller", emoji: "🍔" },
  { id: "d2", cat: "Deals",         name: "Bumper Deal B2",        desc: "1 Zinger Burger + Fries + 1 Drink",                                           price: 550,  badge: "⭐ Popular",    emoji: "🍔" },
  { id: "d3", cat: "Deals",         name: "Wing Deal",             desc: "12 Wings + Fries + Drink",                                                    price: 800,  badge: null,            emoji: "🍗" },
  { id: "d4", cat: "Deals",         name: "Zinger Duo",            desc: "2 Zinger Burgers + Fries + 2 Drinks",                                         price: 1000, badge: "💰 Value",      emoji: "🍔" },
  { id: "d5", cat: "Deals",         name: "Pizza Party",           desc: "2 Medium Pizzas + Fries + 1.5 Ltr Drink",                                     price: 2300, badge: "👨‍👩‍👧 Family",  emoji: "🍕" },
  { id: "d6", cat: "Deals",         name: "Large Pizza Deal",      desc: "1 Large Pizza + 2 Zinger Burgers + 1.5 Ltr Drink",                            price: 2400, badge: null,            emoji: "🍕" },
  { id: "d7", cat: "Deals",         name: "XL Pizza Feast",        desc: "1 XL Pizza + 2 Zingers + BBQ Wings + 1.5 Ltr Drink",                          price: 3500, badge: "🎉 Party",      emoji: "🍕" },
  { id: "d8", cat: "Deals",         name: "Birthday Special",      desc: "Free Decor + 1lb Cake + Large Pizza + 2 Zingers + Wings + Fries & Drink",      price: 3000, badge: "🎂 Birthday",   emoji: "🎂" },
  { id: "p1", cat: "Pizza",         name: "Chicken Tikka Pizza",   desc: "Classic crust with tender chicken tikka",       price: 550,  size: 'Small 7"',   badge: null,           emoji: "🍕" },
  { id: "p2", cat: "Pizza",         name: "Chicken Fajita Pizza",  desc: "Loaded fajita chicken & peppers",               price: 550,  size: 'Small 7"',   badge: "🔥 Spicy",     emoji: "🍕" },
  { id: "p3", cat: "Pizza",         name: "BBQ Pizza",             desc: "Smoky BBQ sauce, chicken, onions",              price: 550,  size: 'Small 7"',   badge: null,           emoji: "🍕" },
  { id: "p4", cat: "Pizza",         name: "Chicken Supreme Pizza", desc: "Loaded with premium toppings",                  price: 1100, size: 'Medium 10"', badge: "⭐ Popular",   emoji: "🍕" },
  { id: "p5", cat: "Pizza",         name: "4 Season Pizza",        desc: "Four unique topping sections",                  price: 1100, size: 'Medium 10"', badge: null,           emoji: "🍕" },
  { id: "p6", cat: "Pizza",         name: "Cheese Lover Pizza",    desc: "Triple cheese blend",                           price: 1600, size: 'Large 13"',  badge: "🧀 Cheesy",    emoji: "🍕" },
  { id: "p7", cat: "Pizza",         name: "Veggie Supreme Pizza",  desc: "Fresh garden vegetables",                       price: 1600, size: 'Large 13"',  badge: "🌿 Veggie",    emoji: "🍕" },
  { id: "p8", cat: "Pizza",         name: "Malai Boti Pizza",      desc: "Signature malai boti topping",                  price: 600,  size: 'Small 7"',   badge: "✨ Signature", emoji: "🍕" },
  { id: "p9", cat: "Pizza",         name: "Crown Crust Pizza",     desc: "Cheese-stuffed crown crust",                    price: 650,  size: 'Small 7"',   badge: "👑 Special",   emoji: "🍕" },
  { id: "b1", cat: "Burgers",       name: "Zinger Burger",         desc: "Crispy fried chicken with zinger sauce",        price: 400,  badge: "🔥 Fan Fav", emoji: "🍔" },
  { id: "b2", cat: "Burgers",       name: "Tower Burger",          desc: "Double stacked with all toppings",              price: 600,  badge: null,          emoji: "🍔" },
  { id: "b3", cat: "Burgers",       name: "Chicken Burger",        desc: "Classic crispy chicken burger",                 price: 350,  badge: null,          emoji: "🍔" },
  { id: "b4", cat: "Burgers",       name: "Chicken Cheese Burger", desc: "With melted cheese slice",                      price: 380,  badge: "🧀",          emoji: "🍔" },
  { id: "b5", cat: "Burgers",       name: "Jalapeno Burger",       desc: "With spicy jalapeño peppers",                   price: 550,  badge: "🌶️ Hot",      emoji: "🍔" },
  { id: "b6", cat: "Burgers",       name: "Double Decker Burger",  desc: "Double patty, double satisfaction",             price: 550,  badge: null,          emoji: "🍔" },
  { id: "b7", cat: "Burgers",       name: "Crispy Special Burger", desc: "Our house special loaded burger",               price: 600,  badge: "⭐ Special",   emoji: "🍔" },
  { id: "fc1", cat: "Fried Chicken", name: "1 Crispy Piece",       desc: "Golden crispy fried chicken",                  price: 250,  badge: null,           emoji: "🍗" },
  { id: "fc2", cat: "Fried Chicken", name: "2 Crispy Pieces",      desc: "Two golden crispy pieces",                     price: 450,  badge: "💰 Save",      emoji: "🍗" },
  { id: "fc3", cat: "Fried Chicken", name: "4 Crispy Pieces",      desc: "Four golden crispy pieces",                    price: 900,  badge: "👨‍👩‍👧 Share",  emoji: "🍗" },
  { id: "fc4", cat: "Fried Chicken", name: "Nuggets (6pcs)",       desc: "Crispy chicken nuggets",                       price: 350,  badge: null,           emoji: "🍗" },
  { id: "fc5", cat: "Fried Chicken", name: "Wings (6pcs)",         desc: "Crispy chicken wings",                         price: 400,  badge: null,           emoji: "🍗" },
  { id: "fc6", cat: "Fried Chicken", name: "Wings (12pcs)",        desc: "A dozen crispy wings",                         price: 700,  badge: "🔥 Hot",       emoji: "🍗" },
  { id: "fc7", cat: "Fried Chicken", name: "BBQ Wings (6pcs)",     desc: "Wings in smoky BBQ glaze",                     price: 400,  badge: null,           emoji: "🍗" },
  { id: "fc8", cat: "Fried Chicken", name: "Hot Shots (6pcs)",     desc: "Spicy bite-sized hot shots",                   price: 400,  badge: "🌶️",           emoji: "🍗" },
  { id: "sw1", cat: "Shawarma",     name: "Chicken Shawarma",      desc: "Classic chicken shawarma wrap",                price: 200,  badge: null,            emoji: "🌯" },
  { id: "sw2", cat: "Shawarma",     name: "Chicken Cheese Shawarma", desc: "With melted cheese",                         price: 230,  badge: "🧀",            emoji: "🌯" },
  { id: "sw3", cat: "Shawarma",     name: "Zinger Shawarma",       desc: "Zinger chicken in shawarma style",             price: 300,  badge: "⭐ Popular",    emoji: "🌯" },
  { id: "sw4", cat: "Shawarma",     name: "Special Shawarma",      desc: "Our loaded special shawarma",                  price: 350,  badge: "✨ Special",    emoji: "🌯" },
  { id: "f1",  cat: "Fries",        name: "Regular Fries",         desc: "Classic salted fries",                         price: 150,  badge: null,            emoji: "🍟" },
  { id: "f2",  cat: "Fries",        name: "Large Fries",           desc: "Extra large portion",                          price: 250,  badge: null,            emoji: "🍟" },
  { id: "f3",  cat: "Fries",        name: "Loaded Fries Regular",  desc: "Fries topped with sauce & toppings",           price: 350,  badge: "🔥 Loaded",     emoji: "🍟" },
  { id: "f4",  cat: "Fries",        name: "Loaded Fries Large",    desc: "Large loaded fries",                           price: 600,  badge: null,            emoji: "🍟" },
  { id: "f5",  cat: "Fries",        name: "Pizza Fries Regular",   desc: "Fries with pizza toppings",                    price: 350,  badge: "🍕",            emoji: "🍟" },
  { id: "f6",  cat: "Fries",        name: "Masala Fries",          desc: "Spiced masala fries",                          price: 250,  badge: "🌶️",            emoji: "🍟" },
  { id: "r1",  cat: "Rolls & Wraps", name: "Chicken Roll",         desc: "Classic chicken paratha roll",                 price: 300,  badge: null,            emoji: "🌯" },
  { id: "r2",  cat: "Rolls & Wraps", name: "Chicken Cheese Roll",  desc: "With melted cheese",                          price: 330,  badge: "🧀",            emoji: "🌯" },
  { id: "r3",  cat: "Rolls & Wraps", name: "Zinger Roll",          desc: "Crispy zinger in a roll",                     price: 400,  badge: "⭐",            emoji: "🌯" },
  { id: "r4",  cat: "Rolls & Wraps", name: "Zinger Cheese Roll",   desc: "Zinger with extra cheese",                    price: 430,  badge: null,            emoji: "🌯" },
  { id: "r5",  cat: "Rolls & Wraps", name: "Seekh Kabab Roll",     desc: "Juicy seekh kabab roll",                      price: 400,  badge: null,            emoji: "🌯" },
  { id: "r6",  cat: "Rolls & Wraps", name: "Bihari Roll",          desc: "Spiced bihari chicken roll",                  price: 550,  badge: "🌶️",            emoji: "🌯" },
  { id: "pa1", cat: "Pasta",        name: "Crispy Special Pasta",  desc: "Creamy white sauce with crispy chicken",       price: 600,  badge: "⭐ Special",    emoji: "🍝" },
  { id: "pa2", cat: "Pasta",        name: "Chicken Alfredo",       desc: "Classic alfredo with grilled chicken",         price: 500,  badge: null,            emoji: "🍝" },
  { id: "dr1", cat: "Drinks",       name: "NR Drink",              desc: "Regular cold drink bottle",                    price: 80,   badge: null,            emoji: "🥤" },
  { id: "dr2", cat: "Drinks",       name: "500ml Drink",           desc: "500ml cold drink",                             price: 120,  badge: null,            emoji: "🥤" },
  { id: "dr3", cat: "Drinks",       name: "1 Liter Drink",         desc: "1 liter bottle",                               price: 180,  badge: null,            emoji: "🥤" },
  { id: "dr4", cat: "Drinks",       name: "1.5 Liter Drink",       desc: "1.5 liter bottle",                             price: 220,  badge: null,            emoji: "🥤" },
  { id: "dr5", cat: "Drinks",       name: "2.25 Liter Drink",      desc: "Family size",                                  price: 280,  badge: "👨‍👩‍👧",         emoji: "🥤" },
  { id: "dr6", cat: "Drinks",       name: "Water",                 desc: "Cold mineral water",                           price: 60,   badge: null,            emoji: "💧" },
];

// Each branch gets its own copy of menu items (with availability per branch)
export const buildDefaultBranchMenu = () =>
  BASE_ITEMS.map(i => ({ ...i, image: null, available: true }));

export const SPIN_PRIZES = [
  { label: "10% OFF",    type: "discount", value: 10 },
  { label: "Free Fries", type: "item",     value: "Regular Fries" },
  { label: "Rs.50 OFF",  type: "discount", value: 50 },
  { label: "Try Again",  type: "none",     value: null },
  { label: "Free Drink", type: "item",     value: "NR Drink" },
  { label: "15% OFF",    type: "discount", value: 15 },
  { label: "Free Roll",  type: "item",     value: "Chicken Roll" },
  { label: "Rs.100 OFF", type: "discount", value: 100 },
];

export const ORDER_STATUSES = [
  { key: "received",   label: "Order Received",    icon: "📋", color: "#f59e0b" },
  { key: "preparing",  label: "Preparing",         icon: "👨‍🍳", color: "#3b82f6" },
  { key: "ready",      label: "Ready",             icon: "✅", color: "#10b981" },
  { key: "picked",     label: "Out for Delivery",  icon: "🏍️", color: "#8b5cf6" },
  { key: "delivered",  label: "Delivered",         icon: "🎉", color: "#22c55e" },
];

export const EMOJI_OPTIONS = ["🍕","🍔","🍗","🌯","🍟","🥤","🍝","🎂","🧀","🌶️","🥗","🍖","🫓","💧","🎉","⭐","🔥","✨"];

export const RESTAURANT = {
  name: "The Crispy Corner",
  tagline: "Meet the good taste today",
  phone: ["0330-5363789", "0330-6663789", "0317-5263789"],
  hours: "11:00 AM – 3:00 AM (Night)",
};