# Privacy and rating answers (suggested: check them against your final app)

The app as shipped collects no data, has no ads, no accounts, no purchases and no network features. These answers match that. If you add anything later, change them first.

## Google Play, Data safety form
- Does your app collect or share any of the required user data types? **No**
- Is all of the user data collected by your app encrypted in transit? (not applicable, nothing collected)
- Do you provide a way for users to request that their data be deleted? (not applicable)
- Privacy policy URL: your hosted `privacy-policy.html`

## Google Play, other App content
- Ads: **No, my app does not contain ads**
- App access: all functionality available without special access
- Content rating (IARC questionnaire): category **Game**; violence **No**, sexual content **No**, language **No**, controlled substances **No**, user-to-user interaction **No**, shares location **No**, digital purchases **No**
- Target audience: choose **13 and over** (or 18+) unless you want to follow Google's Families Policy for children
- News app / COVID / government: **No**

## Apple, App Privacy ("nutrition label")
- Data collection: **Data Not Collected**
- Tracking: **No**
- Privacy policy URL: your hosted `privacy-policy.html`

## Apple, Age rating questionnaire
Answer **None / No** for every item (cartoon violence, realistic violence, profanity, mature themes, gambling, horror, medical, alcohol/drugs, sexual content, contests, unrestricted web access, user-generated content).

## Apple, Export compliance
`usesNonExemptEncryption` is already set to **false** in `app.json`, so you do not need to upload compliance documents.
