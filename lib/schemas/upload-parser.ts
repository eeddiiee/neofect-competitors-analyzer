import Papa from 'papaparse';
import { z } from 'zod';
import matter from 'gray-matter';

const booleanString = z.string().transform((value, ctx) => {
  const normalized = value.trim().toLowerCase();
  if (['true', '1', 'yes', 'y'].includes(normalized)) {
    return true;
  }
  if (['false', '0', 'no', 'n'].includes(normalized)) {
    return false;
  }

  ctx.addIssue({
    code: z.ZodIssueCode.custom,
    message: 'Expected a boolean-like value',
    path: ctx.path,
  });
  return z.NEVER;
});

const optionalNumber = z
  .string()
  .transform((value) => value.trim())
  .transform((value, ctx) => {
    if (!value) {
      return undefined;
    }
    const parsed = Number.parseFloat(value);
    if (Number.isNaN(parsed)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Expected a numeric value',
        path: ctx.path,
      });
      return z.NEVER;
    }
    return parsed;
  })
  .optional();

const csvRowSchema = z.object({
  competitor_name: z
    .string({ required_error: 'competitor_name is required' })
    .min(1, { message: 'competitor_name is required' }),
  company_hq: z.string().optional(),
  product_code: z
    .string({ required_error: 'product_code is required' })
    .min(1, { message: 'product_code is required' }),
  product_name: z
    .string({ required_error: 'product_name is required' })
    .min(1, { message: 'product_name is required' }),
  category: z.string({ required_error: 'category is required' }).min(1, { message: 'category is required' }),
  remote_rehab_support: booleanString,
  fda_status: z
    .string({ required_error: 'fda_status is required' })
    .min(1, { message: 'fda_status is required' }),
  hcpcs_candidate: z.string().optional(),
  msrp_usd: optionalNumber,
});

type CsvRow = z.infer<typeof csvRowSchema>;

export type ParsedCompetitorRecord = {
  competitorName: string;
  competitor: {
    companyName: string;
    hqCountry?: string;
  };
  product: {
    productCode: string;
    productName: string;
    category: string;
    remoteRehabSupport: boolean;
  };
  regulatory: {
    fdaStatus: string;
    hcpcsCandidate?: string;
  };
  pricing: {
    msrpUsd?: number;
  };
};

export function parseCompetitorCsv(csv: string): ParsedCompetitorRecord[] {
  const result = Papa.parse<Record<string, string>>(csv, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header) => header.trim().toLowerCase(),
  });

  if (result.errors.length > 0) {
    const [{ message }] = result.errors;
    throw new Error(`CSV parse error: ${message}`);
  }

  return result.data.map((row, index) => {
    const parsed = csvRowSchema.safeParse(row);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      const field = issue.path.join('.') || 'row';
      throw new Error(`Row ${index + 1} [${field}]: ${issue.message}`);
    }

    const normalized = normalizeCsvRow(parsed.data);
    return normalized;
  });
}

function normalizeCsvRow(row: CsvRow): ParsedCompetitorRecord {
  return {
    competitorName: row.competitor_name,
    competitor: {
      companyName: row.competitor_name,
      hqCountry: row.company_hq || undefined,
    },
    product: {
      productCode: row.product_code,
      productName: row.product_name,
      category: row.category,
      remoteRehabSupport: row.remote_rehab_support,
    },
    regulatory: {
      fdaStatus: row.fda_status,
      hcpcsCandidate: row.hcpcs_candidate || undefined,
    },
    pricing: {
      msrpUsd: row.msrp_usd,
    },
  };
}

const markdownFrontmatterSchema = z.object({
  product_code: z
    .string({ required_error: 'product_code is required' })
    .min(1, { message: 'product_code is required' }),
  key_features: z.array(z.string()).default([]),
  last_reviewed_at: z
    .union([z.string(), z.date()])
    .optional()
    .transform((value) => (value ? new Date(value) : undefined)),
});

export type ProductMarkdown = {
  metadata: {
    productCode: string;
    keyFeatures: string[];
    lastReviewedAt?: Date;
  };
  body: string;
};

export function parseProductMarkdown(markdown: string): ProductMarkdown {
  const { data, content } = matter(markdown);
  const parsed = markdownFrontmatterSchema.safeParse(data);

  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    throw new Error(`Markdown frontmatter error: ${issue.message}`);
  }

  return {
    metadata: {
      productCode: parsed.data.product_code,
      keyFeatures: parsed.data.key_features,
      lastReviewedAt: parsed.data.last_reviewed_at,
    },
    body: content.trim(),
  };
}
