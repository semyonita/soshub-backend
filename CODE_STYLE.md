# Duck Backend Code Style Guide

## Key Points:

1. **Communication streamlining:**   
   1. When the interface is available from frontend we should prioritize it whenever possible and then building mappers/data models basing on it  
   2. When it’s not - we start with building data models and providing interfaces to the frontend team ASAP so they can create mocks basing on them  
2. **Common sense first.** We follow all available best practices especially described below so we achieve the best code quality possible UNLESS they aren’t optimal for that specific case (which should be mentioned as comment).

## Code Consistency and Maintainability:

1. **Consistency:** Maintain consistent code patterns throughout the project.  
2. **Design Principles:** Adhere to SOLID, ACID, YAGNI, KISS, and DRY principles.  
3. **Strict Typing:** Enforce strict typing. Avoid using 'any' and unjustified 'as unknown' type assertions.  
4. **Performance:** Avoid database queries and requests to 3rd party APIs in cycles. Balance load between database and backend to avoid bottlenecks wherever possible. Seek consensus with frontend  
5. **Service/Module Granularity:** Break down overly complex services/modules into smaller, manageable ones. Keep common logic with no side effects in root-level utils files.  
6. **File Structure:** Use the file structure recommended by Nest.js.   
7. **Avoid nested ternary operators**  
8. **Documentation:** We have swagger that automatically generates it. Though make sure to add necessary annotations  
9. **Tests:** Make sure to add unit tests for the most critical pieces of your services

## Naming Conventions:

1. **Variables, Constants, Imports:** camelCase  
2. **Global Constants:** SCREAMING_SNAKE_CASE  
3. **Boolean Variables/Predicates:** Use 'is', 'has', or 'can' prefixes (e.g., isVisible, hasAccess).  
4. **Classes and Types:** PascalCase  
5. **Interfaces:** PascalCase. Use **DTO** postfix for the interfaces used to map API responses  
6. **Files:** Use dash-notation based on content (e.g., media-translator.service.ts for MediaTranslatorService class).  
7. **Folders:** dash-notation  
8. **Callback Argument Names:** Use `acc`, `c` and `i` as a convention, but prioritize clarity (e.g., `images.map((image) =>` )).

## Code Style:

1. **Array Methods:** Favor map, filter, reduce, etc., over explicit 'forEach' loops for readability and expressiveness. Favor for-in and for-of over ‘forEach’ for the same reason.  
2. **Arrow Functions:** Use for concise syntax and to prevent hoisting issues.  
3. **Async/Await:** Handle asynchronous code and promises with async/await for better readability. Avoid **.then** and be careful with **Promise.all** and **Promise.any**  
4. **Map for Ternaries:** Replace complex nested ternaries with Maps where appropriate.  
5. **Avoid Destructuring in Array Methods:** Use `items.map((item) => ...)` instead of `items.map(({title, content, imgSrc}) => ...)` for clarity when dealing with arrays of objects.

## Additional Guidelines:

1. **Avoid Overengineering:** Adhere to YAGNI; start with simpler solutions and expand only when necessary.  
2. **Prefer ORM:** Avoid using raw queries unless it’s impossible to implement with ORM. And in that case make sure you escape parameters.  
3. **Query and Response Interfaces:** Create interfaces for both queries and responses and make sure you add proper annotations for swagger.

## Security:
1. **Isolation:** Prevent users from being able to impact on each other UNLESS required by specific feature. Private space is a priority :)
2. **Admin tools:** Even though we don't have ACL in place, make sure regular users do not have access to admin features. Noone will be happy to see a banana instead of their skin the other day :D

## Status policy:
Adhere to following principles:
- 400 - bad request. Specifically badly formed (e.g. expected number, but got a string or an object)
- 401 - authorization error. User is not recognized at all
- 402 - payment required. E.g. user tries to user product they haven't purchased
- 403 - access denied. E.g. regular user tries to access admin feature
- 404 - "something" not found. Using other user's skin is also a case, they shouldn't "see" it
- 409 - conflict. Trying to use something, that's not available even though request format is valid. E.g. trying to start 2 simultaneous game sessions
- 500 - internal server error. Sometimes makes sense to throw intentionally to show there's something wrong with specific part of the system

## Tech Stack:

1. NodeJS 20  
2. TypeScript  
3. Nest JS  
4. TypeORM  
5. PostgreSQL  
6. … 
