import Airtable from "airtable";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { PromptTemplate } from "@langchain/core/prompts";

const AIRTABLE_API_KEY = process.env.AIRTABLE_API_KEY!;
const AIRTABLE_BASE_ID = process.env.AIRTABLE_BASE_ID!;
const AIRTABLE_TABLE_NAME = "Products";

const base = new Airtable({ apiKey: AIRTABLE_API_KEY }).base(AIRTABLE_BASE_ID);

export async function searchProducts(userQuery: string) {
  const model = new ChatGoogleGenerativeAI({
    temperature: 0.8,
    model: "gemini-1.5-flash",
  });
  const template = new PromptTemplate({
    inputVariables: ["query"],
    template: `Extract key attributes (brand, color, price range, size, etc.) from the following search request:
    "{query}"
    Return the attributes in JSON format like this:
    {"brand": "Nike", "color": "red", "price_range": "50-100", "size": "M"}
    If key attributes are missing, infer reasonable defaults or ask the user for clarifications.`,
  });

  const formattedQuery = await template.format({ query: userQuery });
  let extractedAttributes;

  try {
    extractedAttributes = JSON.parse(await model.call(formattedQuery));
  } catch (error) {
    console.error("Error parsing extracted attributes:", error);
    return {
      message:
        "I'm having trouble understanding your request. Could you clarify?",
    };
  }

  let filters = [];
  if (extractedAttributes.brand)
    filters.push(`FIND("${extractedAttributes.brand}", {Brand}) > 0`);
  if (extractedAttributes.color)
    filters.push(`FIND("${extractedAttributes.color}", {Color}) > 0`);
  if (extractedAttributes.size)
    filters.push(`FIND("${extractedAttributes.size}", {Sizes Available}) > 0`);
  if (extractedAttributes.price_range) {
    const [minPrice, maxPrice] = extractedAttributes.price_range.split("-");
    filters.push(`AND({Price} >= ${minPrice}, {Price} <= ${maxPrice})`);
  }

  if (filters.length === 0) {
    return {
      message:
        extractedAttributes.suggestion ||
        "I need more details to find the right product. Could you specify a brand, color, size, or price range?",
    };
  }

  return new Promise((resolve, reject) => {
    base(AIRTABLE_TABLE_NAME)
      .select({
        filterByFormula: `AND(${filters.join(",")})`,
        maxRecords: 10,
      })
      .eachPage(
        (records, fetchNextPage) => {
          if (records.length === 0) {
            resolve({
              message:
                "No products found matching your criteria. Try adjusting your search!",
            });
          } else {
            resolve(records.map((record) => record.fields));
          }
        },
        (err) => {
          if (err) reject(err);
        },
      );
  });
}
