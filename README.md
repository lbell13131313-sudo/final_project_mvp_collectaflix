# final_project_mvp

Setup guide:
1. Ensure you have a .env file in the inside directory final_project_mvp_collectaflix that contains your VITE_TMDB_API_KEY and VITE_TMDB_BASE_URL that you got from https://www.themoviedb.org
2. go to terminal
3. type in 'cd final_project_mvp_collectaflix' to change to the main directory
4. type in 'npm test' to ensure everything is working properly
5. type 'q' to exit the tests
6. type in 'npm install'
7. type in 'npm run dev'
8. click the provided link to open the app

The Collectaflix App is an app based off of Discogs but instead of being for music collectors its for movie and tv show physical media collectors. You are able to add items for your collection, your wantlist, and your cart. You are unable to do any of those 3 things if you are not signed in. This app solves the problem that some people may have where they are unable to keep track of their home collections. Collectaflix solves this by making it easy for users to add any movies they own into the collection tab.

If the website is in mobile mode, there will only be a search bar up top and a task bar at the bottom. If the website is in website mode, all the navigation and search bar will be at the top.

There are 5 different pages the user can explore.
There is the ExplorePage which is the main page where the user can view the most popular movie and tv show physical medias.
There is the CollectionPage where any items added via the collection button stay.
There is the WantlistPage where any items added via the wantlist button stay.
There is the CartPage where all the items added to the cart stay, at the bottom of there is a total for the cart that adds up the price of all the items added.
There is the AdminPage taht you can only access if you logged in as an admin. In thsi page you can view all users' wantlists.

There is also a login page where you can sign in with any user or password and then choose your permissions. Each user has its own collection, wantlist, and cart that is saved to local storaged. Only admin users are able to view the AdminPage.

This app makes use of 1 API database, the TMDB api. You can find the database at https://www.themoviedb.org. I used this API to allow the user to look up and movies or shows. This API is then populated by MediaService.js with physical format details, number of items, and price.

![Explore page](./screenshots/explore.png)
![Login](./screenshots/login.png)
![Buttons presses](./screenshots/buttonPushed.png)
![Collection page](./screenshots/collection.png)
![Wantlist page](./screenshots/wantlist.png)
![Cart page](./screenshots/cart.png)
![Admin page](./screenshots/admin.png)
![Mobile view of app](./screenshots/mobile.png)

When deploying Collectaflix to Vercel, I had to change a few settings to get it to work. I had to change the framework preset to "Vite". I also had to change the root directory to "final_project_mvp_collectaflix". Lastly I had to add in the environmental variables of VITE_TMDB_API_KEY and VITE_TMDB_BASE_URL. All of these allowed the deployment to work properly.

Deployment Link:
https://final-app-dev-2.vercel.app

If I were to have more time to work on this project, I would made it so you'd be able to choose what format you are adding to collection, wantlist, or cart for each movie. This would make it feel more like Discogs and improve the functionality of the app. I'd also expand on the admin page, making it show more than just ever wantlist.