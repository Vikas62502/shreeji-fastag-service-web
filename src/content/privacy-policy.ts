export type PolicyBlock = {
  heading?: string;
  paragraphs?: string[];
  bullets?: string[];
};

export type PolicySection = {
  id: string;
  number: number;
  title: string;
  blocks: PolicyBlock[];
};

export const privacyPolicyIntro = [
  "This Privacy Policy explains how Shreeji FASTag Service (“we”, “us”, or “our”) collects, uses, stores, processes, shares, and protects information when you visit our website or use our customer-facing FASTag services.",
  "Shreeji FASTag Service is a Bajaj FASTag registration platform. Customers can create an account with their name, contact details, and address, then create a Bajaj FASTag order, select quantity, confirm the delivery address, and pay. Authorised master users sign in to create Bajaj orders, register a Bajaj FASTag by entering customer and vehicle information, verifying the customer mobile OTP, uploading vehicle registration documents, completing Bajaj wallet setup where required, and checking registration status, tag status, and order history.",
  "We respect your privacy and are committed to protecting the personal information you share with us. This Privacy Policy describes our practices for personal data and other information processed through the website and related services.",
  "By using our website or services, you agree to the collection and use of information as described in this Privacy Policy. If you do not agree with the practices described here, please do not use our services.",
  "This Privacy Policy is intended to be read on its own. It also supports applicable Indian privacy and data-protection requirements, including the Information Technology Act, 2000, the Information Technology (Reasonable Security Practices and Procedures and Sensitive Personal Data or Information) Rules, 2011, and the Digital Personal Data Protection Act, 2023 together with applicable rules, as and when those requirements apply to our processing.",
];

export const privacyPolicySections: PolicySection[] = [
  {
    id: "introduction",
    number: 1,
    title: "Introduction",
    blocks: [
      {
        paragraphs: [
          "The purpose of this Privacy Policy is to tell you what information we collect, why we collect it, how we use and share it, how long we keep it, and the choices and rights available to you.",
          "We collect, use, store, process, and protect customer information only as needed to operate Shreeji FASTag Service, complete FASTag orders and registration, process payments, provide support, keep the platform secure, and meet legal and regulatory obligations.",
          "Please read this Privacy Policy carefully before creating an account, submitting vehicle or document information, or making a payment.",
        ],
      },
    ],
  },
  {
    id: "information-we-collect",
    number: 2,
    title: "Information We Collect",
    blocks: [
      {
        paragraphs: [
          "We collect information that you provide to us, information generated when you place or track a FASTag order, and technical information generated when you use the website. We collect personal information when it is needed to deliver a service you request, and we use fair and lawful methods to do so.",
        ],
      },
      {
        heading: "Personal information",
        paragraphs: [
          "When you create an account or complete a FASTag order, we may collect:",
        ],
        bullets: [
          "Full name.",
          "Email address.",
          "Mobile number.",
          "Residential address.",
          "Account login credentials, including the email address or mobile number and password used to access the account.",
          "Other personal identifiers that you provide and that are required for FASTag registration or customer support.",
        ],
      },
      {
        heading: "Vehicle information",
        paragraphs: [
          "To process a FASTag purchase and registration, we may collect:",
        ],
        bullets: [
          "Vehicle registration number.",
          "Vehicle class.",
          "Vehicle type.",
          "Vehicle registration information needed to verify the vehicle and complete FASTag issuance.",
          "Bajaj as the FASTag provider.",
        ],
      },
      {
        heading: "Document information",
        paragraphs: [
          "FASTag registration requires supporting documents. We may collect:",
        ],
        bullets: [
          "Vehicle Registration Certificate (RC).",
          "Other supporting documents required for FASTag registration, verification, or correction of an order.",
        ],
      },
      {
        heading: "Transaction information",
        paragraphs: [
          "When you purchase a FASTag, make a payment, or check an order, we may collect:",
        ],
        bullets: [
          "Order details.",
          "Payment transaction references.",
          "Payment status.",
          "FASTag registration status.",
          "FASTag activation status.",
          "Order history.",
          "FASTag details associated with your account or order.",
        ],
      },
      {
        heading: "Technical information",
        paragraphs: [
          "When you use the website, we may automatically collect:",
        ],
        bullets: [
          "IP address.",
          "Browser information, including browser type.",
          "Device information, including operating system and device type.",
          "Cookies and similar technologies.",
          "Website usage information, such as pages visited, date and time of access, and referring pages.",
        ],
      },
      {
        paragraphs: [
          "We do not currently collect precise device location for Shreeji FASTag Service. If a future feature requires location information, we will collect it only where permitted and, where required, with your permission.",
          "Payment card or bank credentials, where required, are processed by the relevant payment gateway or banking partner. We retain payment transaction references and payment status needed for order processing, reconciliation, support, and records.",
        ],
      },
    ],
  },
  {
    id: "how-we-use-your-information",
    number: 3,
    title: "How We Use Your Information",
    blocks: [
      {
        paragraphs: [
          "We use the information we collect for the following purposes:",
        ],
        bullets: [
          "Customer account creation.",
          "Authentication and account management.",
          "FASTag order processing.",
          "Vehicle verification.",
          "Bajaj FASTag registration.",
          "Payment processing and reconciliation.",
          "Order and FASTag status tracking, including registration and activation status.",
          "Displaying FASTag details and order history in your account.",
          "Customer support and responding to your queries.",
          "Service-related communications, including administrative notices, order updates, and important changes to the service.",
          "Fraud prevention.",
          "Security of the website, accounts, documents, and transactions.",
          "Legal and regulatory compliance, including responding to lawful requests and protecting our rights and the rights of others.",
          "Improving website functionality and understanding how the services are used.",
        ],
      },
      {
        paragraphs: [
          "We use personal information to provide and manage the services you request from us. We also use information to communicate with you for administrative purposes, to notify you about important changes, and to respond to your queries.",
          "Marketing communications are sent only with appropriate consent. We may send promotional materials only if you have opted in to receive them. You may withdraw marketing consent at any time. Service-related communications that are necessary to complete an order, registration, payment, or support request may still be sent where needed to provide the service.",
        ],
      },
    ],
  },
  {
    id: "sharing-of-information",
    number: 4,
    title: "Sharing of Information",
    blocks: [
      {
        paragraphs: [
          "We do not sell, trade, or rent your personal information to third parties.",
          "We share customer information only when it is necessary for the relevant service, to complete a transaction you request, to operate the platform, or when disclosure is required by law. We share only the information needed for that purpose.",
        ],
      },
      {
        heading: "When we may share information",
        bullets: [
          "Bajaj, so that the FASTag can be registered, activated, and serviced.",
          "Payment gateway providers, to process payments, confirm payment status, and support reconciliation.",
          "Hosting and infrastructure providers, to operate and secure the website and related systems.",
          "Technical service providers who help us run, maintain, or support the platform.",
          "Customer support providers who assist with account, order, registration, or payment queries.",
          "Government, regulatory, or legal authorities when disclosure is required by law, regulation, legal process, or to protect rights, safety, and security.",
        ],
      },
      {
        paragraphs: [
          "Service providers who process information on our behalf are expected to use it only to provide the relevant service and to protect it with appropriate safeguards.",
        ],
      },
    ],
  },
  {
    id: "data-security",
    number: 5,
    title: "Data Security",
    blocks: [
      {
        paragraphs: [
          "We take reasonable steps to protect your personal information from unauthorized access, use, disclosure, alteration, or destruction. We use appropriate technical and organizational safeguards designed for a customer-facing FASTag platform.",
        ],
        bullets: [
          "Secure authentication for customer accounts.",
          "Restricted access to customer data, limited to personnel and service providers who need it for an authorized purpose.",
          "HTTPS communication for website traffic.",
          "Secure handling of uploaded documents, including vehicle registration documents.",
          "Protection against unauthorized access to accounts, orders, and stored information.",
          "Appropriate technical and organizational measures to protect personal data during collection, storage, use, and sharing.",
        ],
      },
      {
        paragraphs: [
          "No online system is 100% secure, and we cannot guarantee the absolute security of your data. You are responsible for keeping your account password confidential and for notifying us if you believe your account or information has been compromised.",
          "This Privacy Policy does not claim any security certification or security mechanism that has not been verified or implemented for Shreeji FASTag Service.",
        ],
      },
    ],
  },
  {
    id: "customer-rights",
    number: 6,
    title: "Customer Rights",
    blocks: [
      {
        paragraphs: [
          "Subject to applicable law, you have the following rights regarding your personal information:",
        ],
        bullets: [
          "Access the personal information we hold about you.",
          "Correct inaccurate or incomplete information.",
          "Request deletion of personal information where legally permissible.",
          "Withdraw marketing consent.",
          "Withdraw consent for processing that is based on consent, where withdrawal is permitted by law.",
          "Raise privacy-related complaints and grievances.",
          "Request information about how your personal data is processed.",
        ],
      },
      {
        paragraphs: [
          "Certain records may need to be retained even after a deletion request. We may retain information where required for legal, financial, regulatory, tax, accounting, fraud-prevention, or dispute-resolution purposes, or where retention is otherwise permitted by law.",
          "To exercise a right, contact us using the details in the Contact Information and Grievance Redressal section. We may need to verify your identity before acting on a request.",
          "Where the Digital Personal Data Protection Act, 2023 applies, you may also have the right to nominate another person to exercise your rights in the event of death or incapacity, and the right to complain to the Data Protection Board of India after using our grievance process, as provided by applicable law.",
        ],
      },
    ],
  },
  {
    id: "cookies-and-tracking",
    number: 7,
    title: "Cookies and Tracking Technologies",
    blocks: [
      {
        paragraphs: [
          "Our website uses cookies and similar technologies to operate the service and improve your experience. Cookies may be used for:",
        ],
        bullets: [
          "Authentication.",
          "Session management.",
          "Website functionality.",
          "User experience, including remembering necessary preferences.",
          "Analytics, where applicable, to understand website usage and improve functionality.",
        ],
      },
      {
        paragraphs: [
          "You can control the use of cookies through your browser settings. If you disable cookies, some parts of the website, including login and session features, may not work properly.",
        ],
      },
    ],
  },
  {
    id: "third-party-services",
    number: 8,
    title: "Third-Party Services and Links",
    blocks: [
      {
        paragraphs: [
          "Bajaj, payment gateways, and other external service providers may process information under their own privacy policies and terms.",
          "Our website may contain links to third-party websites or services. We are not responsible for the privacy practices or content of those third-party sites. When you leave our website or interact with a bank, payment gateway, or other provider, their policies and terms apply to that interaction.",
          "We encourage you to read the privacy policy and terms of any third party with whom you share information or through whom a FASTag or payment service is completed.",
        ],
      },
    ],
  },
  {
    id: "data-retention",
    number: 9,
    title: "Data Retention",
    blocks: [
      {
        paragraphs: [
          "We retain customer information only for as long as necessary for:",
        ],
        bullets: [
          "Providing FASTag services.",
          "Processing orders.",
          "Maintaining registration and transaction records.",
          "Meeting legal and regulatory requirements.",
          "Dispute resolution.",
          "Legitimate business requirements, including security, fraud prevention, reconciliation, and customer support.",
        ],
      },
      {
        paragraphs: [
          "When information is no longer required for these purposes, we will delete, anonymize, or otherwise dispose of it in accordance with applicable law and our operational requirements. Some records, including order, payment, vehicle, and registration records, may be kept for longer periods where law, regulation, audit, or dispute handling requires it.",
        ],
      },
    ],
  },
  {
    id: "childrens-privacy",
    number: 10,
    title: "Children’s Privacy",
    blocks: [
      {
        paragraphs: [
          "The Shreeji FASTag Service platform is not intended for children to independently create accounts or submit personal information. FASTag purchase and registration involve vehicle, identity, document, and payment information that must be provided by an adult customer or by a person legally authorized to act for the vehicle owner.",
          "We do not knowingly collect personal information from children for independent account creation. If we learn that a child has independently created an account or submitted personal information, we will take reasonable steps to delete that information, unless retention is required by law.",
        ],
      },
    ],
  },
  {
    id: "changes-to-this-policy",
    number: 11,
    title: "Changes to Privacy Policy",
    blocks: [
      {
        paragraphs: [
          "We may update this Privacy Policy from time to time. Any revised version will be published on the Shreeji FASTag Service website, and the Last Updated date at the top of this page will be revised.",
          "Your continued use of the website or services after changes have been posted constitutes your agreement to the revised Privacy Policy, to the extent permitted by applicable law. Where a change requires fresh consent, we will request that consent before using your information for the new purpose.",
        ],
      },
    ],
  },
  {
    id: "contact-and-grievance",
    number: 12,
    title: "Contact Information and Grievance Redressal",
    blocks: [
      {
        paragraphs: [
          "If you have any questions or concerns about this Privacy Policy, our data practices, or a privacy-related complaint, please contact us using the details published on this page.",
          "The registered legal name, address, privacy email, phone number, and grievance officer details of the entity operating Shreeji FASTag Service must be confirmed by the business team before they are published. Until those details are confirmed, this page identifies them as pending confirmation and does not substitute details from another organization.",
        ],
      },
      {
        heading: "How to raise a privacy request or complaint",
        paragraphs: [
          "You may contact us to access or correct your information, request deletion where legally permissible, withdraw marketing consent, or raise a privacy grievance. Please include enough information for us to identify your account or order, such as the registered email address, mobile number, vehicle registration number, or order reference.",
          "We will review privacy requests and grievances and respond within a reasonable period, and within any period required by applicable law. If you are not satisfied with our response, you may use any further remedy available under applicable Indian law, including, where applicable, a complaint to the Data Protection Board of India.",
        ],
      },
    ],
  },
];
