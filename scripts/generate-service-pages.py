#!/usr/bin/env python3
"""Generate Jude /services/* SEO landing pages + sitemap entries."""

from __future__ import annotations

import json
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
from site_common import (  # noqa: E402
    BANNED_HERO_IMAGES,
    CACHE,
    HUBS,
    SERVICES,
    esc,
    faq_details_html,
    lined,
    mega_footer,
    reviews_section,
    shared_faqs,
)

TODAY = date.today().isoformat()
OUT = ROOT / "services"
OUT.mkdir(exist_ok=True)

SERVICE_PAGES = [
    {
        "slug": "corporate-coffee-catering",
        "name": "Corporate Coffee Catering",
        "short": "Corporate Catering",
        "h1": "Corporate coffee catering in Central Florida",
        "eyebrow": "Corporate events · offices · conferences",
        "lead": "We bring a full espresso bar to your office or event, with every drink made to order.",
        "meta": "Corporate coffee catering across Central Florida. Mobile espresso for offices, conferences, and client events. Get a quote from Jude.",
        "og_title": "Corporate Coffee Catering | Jude",
        "hero_img": "/images/barista.png",
        "hero_alt": "Jude baristas with the coffee cart at a corporate event",
        "steps_img": "/images/team.png",
        "why_title": "Why companies book a mobile coffee cart",
        "why": [
            ("Thank\nyour team", "It’s an easy way to say thanks, and nobody on your side has to set it up."),
            ("Welcome\nclients", "Clients get a coffee when they walk in, made how they like it."),
            ("Get people\ntalking", "People end up chatting while they wait for their drinks."),
            ("We set up\nand clean up", "We bring the machine, supplies, and baristas, and take it all with us when we’re done."),
        ],
        "body_sections": [
            (
                "Coffee for offices around Central Florida",
                "Jude is based in Lakeland and travels across Tampa Bay, Orlando, and Central Florida for corporate coffee catering. Whether you are hosting an all-hands in Westshore, a client day in Winter Park, or a product launch in Lake Nona, we make every drink on site.",
            ),
            (
                "Offices, conferences, and brand days",
                "We do employee appreciation mornings, recruiting events, trade show booths, and quarterly meetings. Tell us your headcount and hours, and we’ll plan the menu and staffing so the line keeps moving.",
            ),
            (
                "What to expect on event day",
                "We get there early so everything is ready before your first guest. We take orders, make the drinks, and get to know your team. When we’re done, we pack up and leave the space clean.",
            ),
        ],
        "types_title": "Corporate events we serve",
        "types": [
            "Employee appreciation days",
            "Client & prospect meetings",
            "Conferences & trade shows",
            "Product launches",
            "Office holiday parties",
            "Recruiting open houses",
            "Wellness weeks",
            "All-hands and town halls",
        ],
        "steps_title": "How booking corporate coffee works",
        "steps": [
            ("Tell us\nabout it", "Date, venue, headcount, and what it’s for."),
            ("We send\na quote", "You’ll get a menu, a staffing plan, and a price based on your guest count and how long you need us."),
            ("Sort out\nthe details", "We’ll go over load-in, power, and where the cart goes with you, your venue, or your planner. If it’s outside, we’ll plan for weather too."),
            ("We show up\nand serve", "We get there early, set up, make the coffee, and clean up after ourselves. You get to enjoy your event."),
        ],
        "close_title": "Planning a corporate event?",
    },
    {
        "slug": "wedding-coffee-cart",
        "name": "Wedding Coffee Cart",
        "short": "Wedding Coffee Bar",
        "h1": "Wedding coffee cart catering in Central Florida",
        "eyebrow": "Weddings · cocktail hour · reception",
        "lead": "A full espresso bar for cocktail hour, dessert, or late night.",
        "meta": "Wedding coffee cart catering in Central Florida. Mobile espresso for cocktail hour, reception, and late-night. Get a quote from Jude.",
        "og_title": "Wedding Coffee Cart | Jude",
        "hero_img": "/images/popup.png",
        "hero_alt": "Jude coffee cart at a wedding celebration",
        "steps_img": "/images/barista.png",
        "why_title": "Why couples book a wedding coffee cart",
        "why": [
            ("A guest\nfavorite", "Guests order what they like, and we make it in front of them."),
            ("Flexible\ntiming", "Cocktail hour, dessert, or late night. We’ll work with your timeline."),
            ("Fits the\nvenue", "Barns, hotels, backyards, and waterfront setups across Central Florida."),
            ("We handle\nthe bar", "The machine, supplies, cups, and baristas are all included."),
        ],
        "body_sections": [
            (
                "Coffee at your reception",
                "Jude brings a mobile wedding coffee cart to Lakeland, Tampa Bay, Orlando, and the Gulf Coast. Book us for cocktail hour, with dessert, or late at night when everyone needs a second wind.",
            ),
            (
                "Your menu",
                "Espresso-based drinks, drip, and cold brew with house-made syrups. Want a signature drink named after the two of you? Put it in your quote request and we’ll plan it together.",
            ),
            (
                "Day-of flow",
                "We’ll coordinate arrival with your planner or venue, set up before guests come over, and pack up without getting in the way.",
            ),
        ],
        "types_title": "Wedding moments we serve",
        "types": [
            "Cocktail hour coffee bar",
            "Reception espresso service",
            "Dessert-course lattes",
            "Late-night coffee cart",
            "Brunch weddings",
            "Welcome parties",
            "Rehearsal dinners",
            "Day-after brunch",
        ],
        "steps_title": "How booking a wedding coffee cart works",
        "steps": [
            ("Tell us\nabout it", "Date, venue, guest count, and when you’d like coffee served."),
            ("We send\na quote", "You’ll get a menu, a staffing plan, and a price based on your guest count and how long you need us."),
            ("Sort out\nthe details", "We’ll go over load-in, power, and where the cart goes with you, your venue, or your planner. If it’s outside, we’ll plan for weather too."),
            ("We show up\nand serve", "We get there early, set up, make the coffee, and clean up after ourselves. You get to enjoy your event."),
        ],
        "close_title": "Getting married?",
    },
    {
        "slug": "private-parties",
        "name": "Private Party Coffee Cart",
        "short": "Private Parties",
        "h1": "Private party coffee cart catering",
        "eyebrow": "Birthdays · showers · anniversaries",
        "lead": "Bring a specialty espresso cart to backyard celebrations, milestone parties, and gatherings at home or a private venue.",
        "meta": "Private party coffee cart catering in Central Florida. Birthdays, showers, and celebrations with mobile espresso from Jude.",
        "og_title": "Private Party Coffee Cart | Jude",
        "hero_img": "/images/team.png",
        "hero_alt": "Guests gathering near the Jude coffee cart at a private event",
        "steps_img": "/images/popup.png",
        "why_title": "Why hosts book Jude for private parties",
        "why": [
            ("Feels\nspecial", "Guests order whatever they want and we make it on the spot."),
            ("Works at home\nor a venue", "Backyards, clubhouses, barns, and private dining rooms."),
            ("Easy on\nthe host", "We run the cart so you can enjoy your own party."),
            ("Flexible\nmenus", "Espresso, drip, cold brew, and house syrups for mixed crowds."),
        ],
        "body_sections": [
            (
                "Coffee for parties big and small",
                "From birthday brunches in Hyde Park to anniversary dinners in Winter Haven, we bring our coffee cart to private parties across Central Florida.",
            ),
            (
                "Sized for your guest list",
                "Small showers and bigger milestone parties both work. Share your headcount and timing, and we’ll suggest how long to book us for.",
            ),
        ],
        "types_title": "Private parties we serve",
        "types": [
            "Birthday parties",
            "Bridal & baby showers",
            "Anniversaries",
            "Graduation gatherings",
            "Engagement parties",
            "Family reunions",
            "Garden parties",
            "Holiday open houses",
        ],
        "steps_title": "How booking a private party cart works",
        "steps": [
            ("Tell us\nabout it", "Date, place, guest count, and what you’re celebrating."),
            ("We send\na quote", "You’ll get a menu, a staffing plan, and a price based on your guest count and how long you need us."),
            ("Sort out\nthe details", "We’ll go over load-in, power, and where the cart goes with you, your venue, or your planner. If it’s outside, we’ll plan for weather too."),
            ("We show up\nand serve", "We get there early, set up, make the coffee, and clean up after ourselves. You get to enjoy your event."),
        ],
        "close_title": "Planning a party?",
    },
    {
        "slug": "holiday-parties",
        "name": "Holiday Party Coffee Cart",
        "short": "Holiday Parties",
        "h1": "Holiday party coffee catering",
        "eyebrow": "Company parties · seasonal celebrations",
        "lead": "Seasonal espresso for company holiday parties and end-of-year celebrations across Central Florida.",
        "meta": "Holiday party coffee catering in Central Florida. Seasonal espresso for company parties and celebrations. Get a quote from Jude.",
        "og_title": "Holiday Party Coffee Cart | Jude",
        "hero_img": "/images/geo-close.jpg",
        "hero_alt": "Jude coffee cart set up for a celebration",
        "steps_img": "/images/geo-cart-alt.jpg",
        "why_title": "Why holiday parties book a coffee cart",
        "why": [
            ("Seasonal\ndrinks", "Ask us about holiday flavors for your party."),
            ("Works with\ncatering", "Coffee pairs with dessert or after-dinner service."),
            ("Corporate\nready", "Clear quotes and reliable timing for company events."),
            ("Gets people\ntalking", "It gives everyone a reason to get up and mingle."),
        ],
        "body_sections": [
            (
                "Coffee for your holiday party",
                "Jude serves holiday party coffee catering for offices, associations, and private hosts across Lakeland, Tampa Bay, and Orlando. December Fridays and Saturdays book up first.",
            ),
            (
                "Seasonal menu notes",
                "Ask about house syrups and seasonal drink ideas when you request a quote. We keep service efficient so guests can get back to the party.",
            ),
        ],
        "types_title": "Holiday events we serve",
        "types": [
            "Company holiday parties",
            "Client appreciation nights",
            "End-of-year celebrations",
            "Nonprofit galas",
            "Neighborhood open houses",
            "Winter showers",
            "New Year gatherings",
            "Seasonal brand events",
        ],
        "steps_title": "How booking holiday coffee works",
        "steps": [
            ("Tell us\nabout it", "Reach out early. December Fridays and Saturdays book up first."),
            ("We send\na quote", "You’ll get a menu, a staffing plan, and a price based on your guest count and how long you need us."),
            ("Sort out\nthe details", "We’ll go over load-in, power, and where the cart goes with you, your venue, or your planner. If it’s outside, we’ll plan for weather too."),
            ("We show up\nand serve", "We get there early, set up, make the coffee, and clean up after ourselves. You get to enjoy your event."),
        ],
        "close_title": "Planning a holiday party?",
    },
    {
        "slug": "brand-activations",
        "name": "Brand Activation Coffee Cart",
        "short": "Brand Activations",
        "h1": "Brand activation coffee cart catering",
        "eyebrow": "Campaigns · launches · experiential",
        "lead": "An espresso bar for your launch or event, with drinks and a menu that match your brand.",
        "meta": "Brand activation coffee cart catering in Central Florida. Mobile espresso for launches and experiential events. Get a quote from Jude.",
        "og_title": "Brand Activation Coffee Cart | Jude",
        "hero_img": "/images/geo-detail.jpg",
        "hero_alt": "Jude coffee service at a brand event",
        "steps_img": "/images/barista.png",
        "why_title": "Why brands book Jude",
        "why": [
            ("Brings\npeople in", "People stop for coffee and stay to see what you’re doing."),
            ("Matches\nyour brand", "A custom menu, drink names, and stamps to go with your campaign."),
            ("One less\nthing to run", "We handle the coffee so your team can focus on the event."),
            ("Across\nCentral Florida", "We’re based in Lakeland and travel to Tampa and Orlando."),
        ],
        "body_sections": [
            (
                "Why coffee works at brand events",
                "Our coffee cart gives people a reason to walk over. While they wait for a drink, your team gets time to talk with them.",
            ),
            (
                "Made to match your brand",
                "We do product launches, sampling days, and influencer events. Send us your brand guidelines and we’ll tell you what we can do with cups, menu names, and timing.",
            ),
        ],
        "types_title": "Activation formats we support",
        "types": [
            "Product launches",
            "Pop-up brand experiences",
            "Sampling days",
            "Influencer gatherings",
            "Retail takeovers",
            "Conference booth hospitality",
            "Campus and tour stops",
            "Press and media mornings",
        ],
        "steps_title": "How booking a brand activation works",
        "steps": [
            ("Tell us\nabout it", "Date, place, expected crowd, and what the campaign is about."),
            ("We send\na quote", "You’ll get a menu, a staffing plan, and a price based on your guest count and how long you need us."),
            ("Sort out\nthe details", "We’ll go over load-in, power, and where the cart goes with you, your venue, or your planner. If it’s outside, we’ll plan for weather too."),
            ("We show up\nand serve", "We get there early, set up, make the coffee, and clean up after ourselves. You get to enjoy your event."),
        ],
        "close_title": "Planning a brand activation?",
    },
    {
        "slug": "brand-pop-ups",
        "name": "Brand Pop-Up Coffee Cart",
        "short": "Brand Pop-Ups",
        "h1": "Brand pop-up coffee cart catering",
        "eyebrow": "Launches · retail · sampling",
        "lead": "Specialty coffee for your launch day, store opening, or sampling event.",
        "meta": "Brand pop-up coffee cart catering in Central Florida. Espresso for launches, retail takeovers, and sampling days. Get a quote from Jude.",
        "og_title": "Brand Pop-Up Coffee Cart | Jude",
        "hero_img": "/images/geo-cart.jpg",
        "hero_alt": "Jude coffee cart ready for a pop-up event",
        "steps_img": "/images/prep.png",
        "why_title": "Why pop-ups book a coffee cart",
        "why": [
            ("A warm\nwelcome", "Guests can grab a coffee as soon as they walk in."),
            ("Flexible\nsites", "Retail floors, plazas, studios, and parking-lot pop-ups."),
            ("Fast\nservice", "Baristas keep lines moving during peak traffic."),
            ("Quick\ncleanup", "We pack up and leave the space how we found it."),
        ],
        "body_sections": [
            (
                "Coffee catering for launches and store events",
                "We bring our espresso cart to brand pop-ups across Central Florida. You get a coffee bar for the day without having to build one.",
            ),
        ],
        "types_title": "Pop-up formats",
        "types": [
            "Store openings",
            "Weekend sampling",
            "Market stalls",
            "Studio launches",
            "Campus pop-ups",
            "Hotel lobby takeovers",
            "Festival side activations",
            "Collab days with local shops",
        ],
        "steps_title": "How booking a brand pop-up works",
        "steps": [
            ("Tell us\nabout it", "Date, hours, expected traffic, and access to power."),
            ("We send\na quote", "You’ll get a menu, a staffing plan, and a price based on your guest count and how long you need us."),
            ("Sort out\nthe details", "We’ll go over load-in, power, and where the cart goes with you, your venue, or your planner. If it’s outside, we’ll plan for weather too."),
            ("We show up\nand serve", "We get there early, set up, make the coffee, and clean up after ourselves. You get to enjoy your event."),
        ],
        "close_title": "Planning a pop-up?",
    },
    {
        "slug": "office-coffee",
        "name": "Office Coffee Cart",
        "short": "Office Coffee",
        "h1": "Office coffee cart catering",
        "eyebrow": "One visit · recurring perks",
        "lead": "Bring a specialty espresso cart to the office for appreciation mornings, client days, or a repeating perk.",
        "meta": "Office coffee cart catering in Central Florida. Mobile espresso for workplaces and recurring office visits. Get a quote from Jude.",
        "og_title": "Office Coffee Cart | Jude",
        "hero_img": "/images/prep.png",
        "hero_alt": "Barista pulling espresso for an office gathering",
        "steps_img": "/images/team.png",
        "why_title": "Why offices book Jude",
        "why": [
            ("A perk people\nwill use", "Your team gets good coffee, made to order, without leaving work."),
            ("Good for\nclient visits", "Offer visitors a latte when they get there."),
            ("One visit or\nrecurring", "Book a single morning, or ask us about monthly visits."),
            ("Minimal\ndisruption", "We set up for your lobby or common area and pack out clean."),
        ],
        "body_sections": [
            (
                "Espresso at your office, with no equipment to buy",
                "Jude brings office coffee cart catering to Central Florida workplaces, from Lakeland offices to Tampa Bay towers and Orlando studios. Book us once for something special, or set up regular visits.",
            ),
        ],
        "types_title": "Office moments we serve",
        "types": [
            "Employee appreciation mornings",
            "Client visit hospitality",
            "New-hire welcome days",
            "Quarterly all-hands",
            "Department celebrations",
            "Wellness days",
            "Open house recruiting",
            "Vendor appreciation",
        ],
        "steps_title": "How booking office coffee works",
        "steps": [
            ("Tell us\nabout it", "Date, headcount, which floor, and any building security."),
            ("We send\na quote", "You’ll get a menu, a staffing plan, and a price based on your guest count and how long you need us."),
            ("Sort out\nthe details", "We’ll go over load-in, power, and where the cart goes with you, your venue, or your planner. If it’s outside, we’ll plan for weather too."),
            ("We show up\nand serve", "We get there early, set up, make the coffee, and clean up after ourselves. You get to enjoy your event."),
        ],
        "close_title": "Want coffee at your office?",
    },
    {
        "slug": "conference-coffee-catering",
        "name": "Conference Coffee Catering",
        "short": "Conferences",
        "h1": "Conference coffee cart catering",
        "eyebrow": "Booths · breaks · multi-hour service",
        "lead": "Specialty espresso at your booth, at registration, or between sessions.",
        "meta": "Conference coffee cart catering in Central Florida. Mobile espresso for booths, breaks, and multi-hour events. Get a quote from Jude.",
        "og_title": "Conference Coffee Cart | Jude",
        "hero_img": "/images/geo-cart.jpg",
        "hero_alt": "Jude mobile coffee cart ready for event service",
        "steps_img": "/images/geo-cart-alt.jpg",
        "why_title": "Why conferences book a coffee cart",
        "why": [
            ("Brings people\nto your booth", "People stop for good coffee, and your team gets to meet them."),
            ("Works with\nyour agenda", "We plan our hours around your sessions and breaks."),
            ("Keeps the\nline moving", "We staff for the rush so people get back to their sessions on time."),
            ("Easy\nto work with", "One cart, a simple setup, and we clean up when we’re done."),
        ],
        "body_sections": [
            (
                "Coffee for long conference days",
                "Jude provides conference coffee cart catering across Central Florida venues, from hotel ballrooms to expo floors. Book us for one booth, or for everyone between sessions.",
            ),
        ],
        "types_title": "Conference formats",
        "types": [
            "Expo booth hospitality",
            "Morning registration coffee",
            "Break-out session carts",
            "Sponsor lounges",
            "Multi-day conferences",
            "Association meetings",
            "Training institutes",
            "Industry summits",
        ],
        "steps_title": "How booking conference coffee works",
        "steps": [
            ("Tell us\nabout it", "Your agenda, break times, and any booth rules."),
            ("We send\na quote", "You’ll get a menu, a staffing plan, and a price based on your guest count and how long you need us."),
            ("Sort out\nthe details", "We’ll go over load-in, power, and where the cart goes with you, your venue, or your planner. If it’s outside, we’ll plan for weather too."),
            ("We show up\nand serve", "We get there early, set up, make the coffee, and clean up after ourselves. You get to enjoy your event."),
        ],
        "close_title": "Planning a conference?",
    },
    {
        "slug": "coffee-cart-rental",
        "name": "Coffee Cart Rental",
        "short": "Coffee Cart Rental",
        "h1": "Coffee cart rental in Central Florida",
        "eyebrow": "Full-service mobile espresso",
        "lead": "Looking for coffee cart rental near Lakeland, Tampa, or Orlando? Ours comes with baristas and a full espresso menu.",
        "meta": "Coffee cart rental in Central Florida. Full-service mobile espresso catering for weddings, offices, and parties. Get a quote from Jude.",
        "og_title": "Coffee Cart Rental Central Florida | Jude",
        "hero_img": "/images/geo-close.jpg",
        "hero_alt": "Jude mobile coffee cart",
        "steps_img": "/images/story-cart.png",
        "why_title": "What coffee cart rental with Jude includes",
        "why": [
            ("Full\nservice", "The cart, the supplies, and baristas to run it."),
            ("Event-ready\nmenu", "Espresso-based drinks, drip, and cold brew with house syrups."),
            ("Central Florida\ntravel", "Lakeland based, serving Tampa Bay, Orlando, and nearby hubs."),
            ("Clear\nquoting", "Custom pricing from date, guest count, and service length."),
        ],
        "body_sections": [
            (
                "What you get when you rent our cart",
                "Some coffee cart rentals are only the cart. Ours comes with us: we set up, serve your guests, and clean up.",
            ),
            (
                "Where we go",
                "Weddings, corporate events, private parties, brand activations, and holiday gatherings across Central Florida. Browse our service area pages for city-specific details, or start with a quote.",
            ),
        ],
        "types_title": "Events that book coffee cart rental",
        "types": [
            "Weddings",
            "Corporate catering",
            "Private parties",
            "Brand activations",
            "Office visits",
            "Conferences",
            "Holiday parties",
            "Pop-ups",
        ],
        "steps_title": "How booking coffee cart rental works",
        "steps": [
            ("Tell us\nabout it", "Date, place, guest count, and how long you need us."),
            ("We send\na quote", "You’ll get a menu, a staffing plan, and a price based on your guest count and how long you need us."),
            ("Sort out\nthe details", "We’ll go over load-in, power, and where the cart goes with you, your venue, or your planner. If it’s outside, we’ll plan for weather too."),
            ("We show up\nand serve", "We get there early, set up, make the coffee, and clean up after ourselves. You get to enjoy your event."),
        ],
        "close_title": "Want to book the cart?",
    },
]


def page(c: dict) -> str:
    slug = c["slug"]
    why_html = "\n".join(
        f'''          <article class="svc-why__item">
            <h3 class="svc-why__item-title">{lined(t)}</h3>
            <p>{esc(d)}</p>
          </article>'''
        for t, d in c["why"]
    )
    body_html = "\n".join(
        f'''        <section class="svc-block">
          <h2 class="svc-block__title">{esc(t)}</h2>
          <p class="svc-block__text">{esc(p)}</p>
        </section>'''
        for t, p in c["body_sections"]
    )
    types_html = "\n".join(f"          <li>{esc(t)}</li>" for t in c["types"])
    steps_img = c.get("steps_img") or ""
    if steps_img and steps_img == c.get("hero_img"):
        raise SystemExit(f"steps_img must differ from hero on {c['slug']}: {steps_img}")
    steps_html = "\n".join(
        f'''          <li class="svc-steps__item">
            <span class="svc-steps__num" aria-hidden="true">{i:02d}</span>
            <div class="svc-steps__copy">
              <h3 class="svc-steps__title">{lined(t)}</h3>
              <p>{esc(d)}</p>
            </div>
          </li>'''
        for i, (t, d) in enumerate(c["steps"], 1)
    )
    steps_figure = ""
    if steps_img:
        steps_figure = f'''
        <figure class="svc-steps__figure">
          <img class="svc-steps__photo" src="{steps_img}" alt="" width="900" height="1200" loading="lazy" decoding="async">
        </figure>'''
    faqs = shared_faqs()
    faq_html = faq_details_html(faqs)
    schema = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "WebPage",
                "@id": f"https://judecoffee.com/services/{slug}#webpage",
                "url": f"https://judecoffee.com/services/{slug}",
                "name": f"{c['name']} | Jude",
                "description": c["meta"],
                "isPartOf": {"@id": "https://judecoffee.com/#website"},
                "about": {"@id": "https://judecoffee.com/#business"},
                "breadcrumb": {
                    "@type": "BreadcrumbList",
                    "itemListElement": [
                        {
                            "@type": "ListItem",
                            "position": 1,
                            "name": "Home",
                            "item": "https://judecoffee.com/",
                        },
                        {
                            "@type": "ListItem",
                            "position": 2,
                            "name": "Services",
                            "item": "https://judecoffee.com/services",
                        },
                        {
                            "@type": "ListItem",
                            "position": 3,
                            "name": c["short"],
                            "item": f"https://judecoffee.com/services/{slug}",
                        },
                    ],
                },
            },
            {
                "@type": "Service",
                "@id": f"https://judecoffee.com/services/{slug}#service",
                "name": c["name"],
                "serviceType": c["name"],
                "provider": {"@id": "https://judecoffee.com/#business"},
                "areaServed": {"@type": "AdministrativeArea", "name": "Central Florida"},
                "url": f"https://judecoffee.com/services/{slug}",
                "description": c["meta"],
            },
            {
                "@type": "FAQPage",
                "@id": f"https://judecoffee.com/services/{slug}#faq",
                "mainEntity": [
                    {
                        "@type": "Question",
                        "name": q,
                        "acceptedAnswer": {"@type": "Answer", "text": a},
                    }
                    for q, a in faqs
                ],
            },
        ],
    }

    return f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="{esc(c["meta"])}">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <link rel="canonical" href="https://judecoffee.com/services/{slug}">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="en_US">
  <meta property="og:site_name" content="Jude Coffee">
  <meta property="og:url" content="https://judecoffee.com/services/{slug}">
  <meta property="og:title" content="{esc(c["og_title"])}">
  <meta property="og:description" content="{esc(c["meta"])}">
  <meta property="og:image" content="https://judecoffee.com{c["hero_img"].split("?")[0]}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{esc(c["og_title"])}">
  <meta name="twitter:description" content="{esc(c["meta"])}">
  <meta name="theme-color" content="#5a9567">
  <title>{esc(c["name"])} | Jude</title>
  <script type="application/ld+json">
{json.dumps(schema, indent=2, ensure_ascii=False)}
  </script>
  <link rel="icon" href="/images/favicon.png?v=20261221green1" type="image/png" sizes="32x32">
  <link rel="icon" href="/images/icon-mug-48.png?v=20261221green1" type="image/png" sizes="48x48">
  <link rel="apple-touch-icon" href="/images/icon-mug-180.png?v=20261221green1">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,500;9..40,600&family=Inter:wght@200;400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/css/styles.css?v={CACHE}">
  <link rel="stylesheet" href="/css/mobile.css?v={CACHE}">
</head>
<body class="page-svc">
  <a href="#main" class="skip-link">Skip to content</a>
  <main id="main">
    <section class="svc-hero">
      <div class="svc-hero__media" aria-hidden="true">
        <img class="svc-hero__photo" src="{c["hero_img"]}" alt="" width="1200" height="1500" fetchpriority="high" decoding="async">
        <div class="svc-hero__shade"></div>
      </div>
      <a href="/" class="svc-hero__logo logo" aria-label="Jude — Home">
        <img src="/images/Artboard%201.png?v=20261221green1" alt="" class="logo-img" width="1081" height="1081" decoding="async">
      </a>
      <div class="svc-hero__copy">
        <p class="svc-hero__eyebrow">{esc(c["eyebrow"])}</p>
        <h1 class="svc-hero__title">{esc(c["h1"])}</h1>
        <p class="svc-hero__lead">{esc(c["lead"])}</p>
        <div class="svc-hero__actions">
          <a class="btn" href="/contact">Get a quote</a>
          <a class="tagline-underline" href="/services">All services</a>
        </div>
      </div>
    </section>

    <section class="svc-why" aria-labelledby="svc-why-title">
      <div class="svc-why__inner">
        <h2 id="svc-why-title" class="svc-why__title">{esc(c["why_title"])}</h2>
        <div class="svc-why__grid">
{why_html}
        </div>
      </div>
    </section>

    <div class="svc-prose">
{body_html}
    </div>

    <section class="svc-types" aria-labelledby="svc-types-title">
      <div class="svc-types__inner">
        <h2 id="svc-types-title" class="svc-types__title">{esc(c["types_title"])}</h2>
        <ul class="svc-types__list">
{types_html}
        </ul>
      </div>
    </section>

    <section class="svc-steps" aria-labelledby="svc-steps-title">
      <div class="svc-steps__inner">
        <h2 id="svc-steps-title" class="svc-steps__heading">{esc(c["steps_title"])}</h2>
        <div class="svc-steps__layout">
          <ol class="svc-steps__list">
{steps_html}
          </ol>{steps_figure}
        </div>
      </div>
    </section>

    <section class="geo-faq svc-faq" aria-labelledby="svc-faq-title">
      <div class="geo-faq__inner">
        <h2 id="svc-faq-title" class="geo-faq__title">Frequently asked questions</h2>
{faq_html}
      </div>
    </section>

    <section class="svc-close" aria-labelledby="svc-close-title">
      <div class="svc-close__inner">
        <h2 id="svc-close-title" class="svc-close__title">{esc(c["close_title"])}</h2>
        <p class="svc-close__lead">Tell us the date, venue, and guest count, and we’ll send you a custom quote in 1–2 business days.</p>
        <a class="btn" href="/contact">Get a quote</a>
      </div>
    </section>
  </main>

{reviews_section(title=f"What clients say about Jude {c['short'].lower()}")}

{mega_footer()}

  <script src="/js/main.js?v={CACHE}"></script>
</body>
</html>
'''


def patch_sitemap() -> None:
    path = ROOT / "sitemap.xml"
    text = path.read_text()
    # Rebuild from scratch with hubs + services
    urls = [
        ("https://judecoffee.com/", "1.0"),
        ("https://judecoffee.com/menu", "0.9"),
        ("https://judecoffee.com/services", "0.95"),
        ("https://judecoffee.com/contact", "0.9"),
        ("https://judecoffee.com/reach-out", "0.8"),
    ]
    for slug, _ in HUBS:
        urls.append((f"https://judecoffee.com/{slug}", "0.9"))
    for slug, _ in SERVICES:
        urls.append((f"https://judecoffee.com/services/{slug}", "0.9"))

    lines = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for loc, pri in urls:
        lines += [
            "  <url>",
            f"    <loc>{loc}</loc>",
            f"    <lastmod>{TODAY}</lastmod>",
            "    <changefreq>weekly</changefreq>",
            f"    <priority>{pri}</priority>",
            "  </url>",
        ]
    lines.append("</urlset>")
    path.write_text("\n".join(lines) + "\n")
    print("updated sitemap.xml")


def main() -> None:
    for c in SERVICE_PAGES:
        hero = c["hero_img"].split("?")[0]
        if hero in BANNED_HERO_IMAGES:
            raise SystemExit(f"Banned hero image on {c['slug']}: {hero}")
        path = OUT / f"{c['slug']}.html"
        path.write_text(page(c))
        print("wrote", path.relative_to(ROOT))
    patch_sitemap()


if __name__ == "__main__":
    main()
