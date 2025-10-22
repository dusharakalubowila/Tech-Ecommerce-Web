import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "jsr:@supabase/supabase-js@2";

const app = new Hono();

app.use("*", cors());
app.use("*", logger(console.log));

// Create Supabase client for admin operations
const getSupabaseAdmin = () => {
  return createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
  );
};

// Create Supabase client for user operations
const getSupabaseClient = () => {
  return createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_ANON_KEY") ?? ""
  );
};

// Sign up endpoint
app.post("/make-server-11103cef/signup", async (c) => {
  try {
    const { email, password, name } = await c.req.json();

    if (!email || !password) {
      return c.json({ error: "Email and password are required" }, 400);
    }

    const supabase = getSupabaseAdmin();

    // Create user with admin client
    // email_confirm is set to true because an email server hasn't been configured
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name: name || "" },
      email_confirm: true, // Automatically confirm the user's email since an email server hasn't been configured
    });

    if (error) {
      console.log(`Sign up error: ${error.message}`);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ 
      success: true, 
      message: "Account created successfully",
      user: {
        id: data.user?.id,
        email: data.user?.email,
        name: data.user?.user_metadata?.name,
      }
    });
  } catch (error) {
    console.log(`Sign up error: ${error}`);
    return c.json({ error: "Failed to create account" }, 500);
  }
});

// Get user profile endpoint (requires authentication)
app.get("/make-server-11103cef/profile", async (c) => {
  try {
    const accessToken = c.req.header("Authorization")?.split(" ")[1];
    
    if (!accessToken) {
      return c.json({ error: "No authorization token provided" }, 401);
    }

    const supabase = getSupabaseAdmin();
    const { data: { user }, error } = await supabase.auth.getUser(accessToken);

    if (error || !user) {
      console.log(`Profile retrieval error: ${error?.message}`);
      return c.json({ error: "Unauthorized" }, 401);
    }

    return c.json({
      id: user.id,
      email: user.email,
      name: user.user_metadata?.name,
    });
  } catch (error) {
    console.log(`Profile retrieval error: ${error}`);
    return c.json({ error: "Failed to get profile" }, 500);
  }
});

app.get("/make-server-11103cef/health", (c) => {
  return c.json({ status: "ok" });
});

Deno.serve(app.fetch);
