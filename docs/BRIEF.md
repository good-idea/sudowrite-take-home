# Sudowrite Mobile Take-home

**Time limit: 2 hours**

### **Instructions**

- Spend a maximum of **2 hours** on this app. Submit whatever you have at the end, even if it is unfinished.
- Use your judgment to decide what to prioritize. We care more about the core interaction, product thinking, architecture, and honest tradeoffs than feature count.
- You may ask James any questions during the 2-hour work period at [james@sudowrite.com](mailto:james@sudowrite.com) or text or call +1 650 636 3578
- You can use any AI tools, libraries, or cloud services you want.

<aside>
🤖

AI use is encouraged. We are specifically interested in how you use AI as leverage while still owning product decisions, architecture, review, testing, and code quality. Please be candid in your README about what AI helped with, what it got wrong, and what you reviewed manually.

</aside>

### Create a README including

- How to build and run the app on an iPhone.
- Product decisions you made and why.
- Architecture decisions, especially around the editor and sync model.
- How you used AI tools and what you manually reviewed or corrected.
- What you would do next if you had more time.

### **Submission**

- Share a GitHub repo or zip file with setup instructions.
- Include a short demo video or screen recording if possible.
- Send the link by email when finished.

---

## **Task: Speech-To-Edit Mobile Editor**

Build a proof-of-concept **React Native iOS app** for editing prose with dictated instructions.

This is different from normal dictation. The user’s speech should not simply be transcribed. Instead, the app should interpret the user’s words as editing instructions. Based on these instructions, it should update the text accordingly.

Think of this as **speech-to-edit**.

For example, if the current text in the editor is:

```
The forest behind their house in upstate New York was Thomas's kingdom. He'd spent every summer day of his short life exploring its trails, cataloging its wildlife, building forts from fallen branches. When the car took him at the corner of Maple and Vine, Susan couldn't bear to look at the trees.

They were too full of her son.

For a year, the forest stood silent and empty. Then one spring morning, Susan heard the familiar patter of small feet running down the trailhead. She looked out the kitchen window and saw Thomas-no, she still couldn't bring herself to call him that-dashing into the woods with a net and a mason jar.
```

If the user says:

> Replace Susan with Janet

We should replace all instances of Susan with Janet:

```
The forest behind their house in upstate New York was Thomas's kingdom. He'd spent every summer day of his short life exploring its trails, cataloging its wildlife, building forts from fallen branches. When the car took him at the corner of Maple and Vine, Janet couldn't bear to look at the trees.

They were too full of her son.

For a year, the forest stood silent and empty. Then one spring morning, Janet heard the familiar patter of small feet running down the trailhead. She looked out the kitchen window and saw Thomas-no, she still couldn't bring herself to call him that-dashing into the woods with a net and a mason jar.
```

Other examples of commands the app should be able to handle:

- Shorten the first paragraph.
- Cut the second paragraph.
- Replace the third paragraph with: "For a year, Janet couldn't do much but cry."
- Make the opening paragraph more ominous while preserving the same basic facts.

### Requirements

- The app should be a React Native app for iOS.
- Using Expo is encouraged.
- User auth is not required. You can assume only one user will be using this app, and thus does not need to be secured.
- The app should have a text editor.
- The editor should use a conflict-free sync architecture (such as Yjs) to persist the text to a server. Multi-user is not required, but you should be able to explain how a second client could connect without last-write-wins data loss.
- There should be a button that starts audio recording to allow user to give their edit instruction via voice.
- The app should interpret and apply the edit instruction. We have provided an OpenRouter key with a limited budget: `<redacted>`. Let us know if it runs out of tokens.
- The app should be delivered in a way that we can build and run on my phone.

### Product Expectations

Use your best judgment to make a good user experience. The core question is not merely whether the AI can edit text, but whether the editing flow feels useful and trustworthy on a phone.

### Extra Credit

If you have more time, add two features that you think would improve the overall user experience or be useful for writers using this app. Explain this in the readme.

After that, if you _still_ have more time, here are other suggestions for features to do:

- **Choices** - If there are multiple plausible edits, show options the user can choose between.
- **Preview Changes** - Let the user preview a diff before applying the edit, with a reject option.
- **Dictionary** - Add a dictionary of character names, places, and proper nouns so the AI does not misspell story-specific terms.

### What We Are Looking For

- Strong product judgment around a writer-facing mobile interaction.
- Clear scoping within a short time-box.
- Thoughtful use of AI.
