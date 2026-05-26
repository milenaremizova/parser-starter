// @todo: напишите здесь код парсера
function getMetaFromPage() {
    const language = document.documentElement.lang;

    const fullTitle = document.querySelector("title").textContent;
    const title = fullTitle.split("—")[0].trim();

    const keywords = document
        .querySelector('meta[name="keywords"]')
        .getAttribute("content")
        .split(",")
        .map((word) => word.trim());

    const description = document
        .querySelector('meta[name="description"]')
        .getAttribute("content");

    const ogMeta = document.querySelectorAll('meta[property^="og:"]');
    const opengraph = {};

    ogMeta.forEach((meta) => {
        const key = meta.getAttribute("property").replace("og:", "");
        let value = meta.getAttribute("content");

        if (key === "title") {
            value = value.split("—")[0].trim();
        }

        opengraph[key] = value;
    });
    return {
        language,
        title,
        keywords,
        description,
        opengraph,
    };
}

function getProductFromPage() {
    const firstSection = document.querySelector("section.product");
    const productId = firstSection.dataset.id;

    const thumbnails = document.querySelectorAll(".preview nav button img");
    const images = Array.from(thumbnails).map((thumb) => ({
        preview: thumb.src,
        full: thumb.dataset.src,
        alt: thumb.alt,
    }));


    const likeButton = document.querySelector(".preview .like");
    const likeButtonIsActive = likeButton.classList.contains("active");

    const productName = document.querySelector("h1").textContent;

    const tagsContainer = document.querySelector(".tags");
    const allTags = tagsContainer.querySelectorAll("span");
    let categories = [];
    let labels = [];
    let discounts = [];
    allTags.forEach((tag) => {
        if (tag.classList.contains("green")) {
            categories.push(tag.textContent);
        } else if (tag.classList.contains("blue")) {
            labels.push(tag.textContent);
        } else if (tag.classList.contains("red")) {
            discounts.push(tag.textContent);
        }
    });

    const tags = {
        category: categories,
        label: labels,
        discount: discounts,
    };

    const priceContainer = document.querySelector(".price");

    const priceText = priceContainer.firstChild.nodeValue;

    const cleanPrice = (text) => parseInt(text.replace(/\D/g, ""), 10);
    const price = cleanPrice(priceText);

    const oldPriceElement = document.querySelector(".price span");
    const oldPrice = cleanPrice(oldPriceElement.textContent);

    const discount = oldPrice - price;
    const discountPercent = ((discount / oldPrice) * 100).toFixed(2) + "%";

    // Получаем текст из блока с ценой
    const priceCurrencyElement = document.querySelector(".price");
    const priceCurrencyText = priceCurrencyElement.textContent.trim();
    const priceCurrencySymbol = priceCurrencyText[0];

    // Словарь для сопоставления символов и кодов валют
    const currencyMap = {
        "₽": "RUB",
        $: "USD",
        "€": "EUR",
    };

    const priceCurrency = currencyMap[priceCurrencySymbol] || null;

    const propertiesData = document.querySelectorAll(".properties li");
    const properties = {};
    propertiesData.forEach((item) => {
        const key = item.querySelector("span:first-child").textContent;
        const value = item.querySelector("span:last-child").textContent;
        properties[key] = value;
    });

    const descriptionElement = document.querySelector(".description");
    let fullHtml = descriptionElement.innerHTML.trim();
    fullHtml = fullHtml.replace(/<([a-zA-Z0-9]+)[^>]*>/g, "<$1>");

    return {
        id: productId,
        name: productName,
        currency: priceCurrency,
        description: fullHtml,
        price,
        oldPrice,
        discount,
        discountPercent,
        isLiked: likeButtonIsActive,
        images: images,
        properties,
        tags,
    };
}

function getSuggestedItemsFromPage() {
    const itemsCards = document.querySelectorAll(".suggested .container .items article");
    const suggestedItems = [];

    itemsCards.forEach((card) => {
        const imageElement = card.querySelector("img");
        const image = imageElement.src;

        const nameElement = card.querySelector("h3");
        const name = nameElement.textContent.trim();

        const priceElement = card.querySelector("b");
        let price = 0;
        let currency = "";

        const currencyMap = {
            "₽": "RUB",
            $: "USD",
            "€": "EUR",
        };

        if (priceElement) {
            const priceText = priceElement.textContent.trim();
            price = priceText.replace(/\D/g, "");
            currency = currencyMap[priceText[0]] || priceText[0];
        }

        const descriptionElement = card.querySelector("p");
        const description = descriptionElement.textContent.trim();

        suggestedItems.push({
            name,
            description,
            image,
            price,
            currency,
        });
    });
    return suggestedItems;
}

function getReviewsItemsFromPage() {
    const reviewCards = document.querySelectorAll(".reviews .container .items article");
    const reviewsItems = [];

    reviewCards.forEach((card) => {
        const filledStars = card.querySelectorAll(".rating .filled");
        const rating = filledStars.length;

        const titleElement = card.querySelector(".title");
        const title = titleElement.textContent.trim();

        const descriptionElement = card.querySelector("p");
        const description = descriptionElement.textContent.trim();

        const authorElement = card.querySelector(".author");
        const avatarElement = authorElement.querySelector("img");
        const avatarObj = avatarElement.src;
        const authorName = authorElement.querySelector("span").textContent.trim();
        const author = {
            avatar: avatarObj,
            name: authorName
        };

        const dataElement = card.querySelector("i");
        const rawDate = dataElement ? dataElement.textContent.trim() : "";
        const [day, month, year] = rawDate.split("/");
        const date = `${day}.${month}.${year}`;

        reviewsItems.push({
            rating,
            author,
            title,
            description,
            date,
        });
    });
    return reviewsItems;
}

function parsePage() {
    return {
        meta: getMetaFromPage(),
        product: getProductFromPage(),
        suggested: getSuggestedItemsFromPage(),
        reviews: getReviewsItemsFromPage(),
    };
}

window.parsePage = parsePage;
