import re

# Get the JSON data from n8n input
data = _('AI Agent').first().json   # This returns: {"output": "Title: ... Body: ..."}
status = "publish"  # Fixed: Added quotes to make it a string

# Access the output text directly
text = data["output"]

# ✅ Extract title inside <b>...</b> following 'Title:'
title_match = re.search(r"Title:\s*<b>(.*?)</b>", text, re.DOTALL)

# ✅ Extract body following 'Body:' (capture everything after that)
body_match = re.search(r"Body:\s*(.*)", text, re.DOTALL)

# ✅ Clean extracted text
title = title_match.group(1).strip() if title_match else ""
article = body_match.group(1).strip() if body_match else ""

# ✅ Remove unwanted line breaks and <br> tags
article = re.sub(r"<br\s*/?>", "\n", article)  # convert <br> to newlines
article = re.sub(r"\n+", "\n", article)        # collapse extra newlines
article = article.replace("\\n", "").strip()

# ✅ Print for debugging (optional)
print("Title:", title)
print("Article:", article)
print("status:", status)

# ✅ Return structured output for next n8n node
return [{
    "title": title,
    "article": article,
    "status": status
}]
