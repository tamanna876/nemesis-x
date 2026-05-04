const { z } = require('zod');

const loginSchema = z.object({
  body: z.object({
    username: z.string().min(3).max(50),
    password: z.string().min(6)
  })
});

const mfaVerifySchema = z.object({
  body: z.object({
    token: z.string().length(6).regex(/^\d+$/)
  })
});

const terminateSessionSchema = z.object({
  params: z.object({
    id: z.string().uuid()
  }),
  query: z.object({
    userId: z.string().regex(/^\d+$/).transform(Number)
  })
});

const firewallRuleSchema = z.object({
  body: z.object({
    type: z.enum(['IP', 'COUNTRY']),
    value: z.string().min(1),
    reason: z.string().min(5).max(255)
  })
});

module.exports = {
  loginSchema,
  mfaVerifySchema,
  terminateSessionSchema,
  firewallRuleSchema
};
