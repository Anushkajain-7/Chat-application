# DSA Chat App

A production-quality chat web application that visually demonstrates foundational data structures in real-time. Built as a strong portfolio piece, the app features a modern dark-themed UI with glassmorphism elements and provides a live visualizer for data structures, showing their states change synchronously as users interact with the chat.

![DSA Chat App](screenshot.png) <!-- Update this image path if necessary -->

## Live DSA Visualizer
Watch data structures update synchronously with chat events:
- **Dynamic Array**: Tracks messages with amortized *O(1)* push operations.
- **Stack (LIFO)**: Maintains navigation and message history with push/pop operations.
- **Linked List**: Visualizes node appending for sequential data storage.
- **Hash Map**: Stores message metadata and key-value pairs with bucket distribution (*O(1)* avg insert/lookup).
- **Hash Set**: Tracks unique active users efficiently (*O(1)* avg add/remove).

## Features
- **Group Chat Interface**: A fully functional mock chat environment.
- **Interactive Simulation**: Built-in "Simulate Conversation" feature to automatically trigger DSA operations.
- **Manual Triggers**: Manually push/pop the stack, manage hash set active users, or delete messages to observe live state changes.
- **Modern UI**: Sleek, responsive, dark-themed interface built using Vanilla CSS.

## Technologies Used
- **Frontend**: HTML5, CSS3, Vanilla JavaScript (ES6+).
- **Architecture**: No external libraries/frameworks to purely demonstrate foundational data structures and native DOM manipulation.

## Getting Started

Follow these instructions to get a copy of the project up and running on your local machine.

### Prerequisites
A minimal local development server (like Python's `http.server`) is recommended to avoid CORS issues when loading local files.

### Installation & Execution
1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/dsa-chat-app.git
   cd dsa-chat-app
   ```

2. **Serve the application locally:**
   Using Python 3 (installed by default on macOS & most Linux distros):
   ```bash
   python3 -m http.server 8000
   ```
   *Alternatively, you can use any other local web server like `npx serve` or the Live Server extension in VS Code.*

3. **Open the App:**
   Navigate your web browser to:
   ```
   http://localhost:8000
   ```

## Usage
1. Type a message in the input box and press **Enter** or click the **Send** button. 
2. Observe the Data Structures Visualizer sidebar update automatically. The Array and Linked List will grow as new messages are added.
3. Use the "Simulate" button to generate automated mock conversations and watch how intensely the structures respond.
4. Interact with the manual operation buttons on the bottom right (e.g., `Stack Pop`, `Join (HashSet)`) to test specific algorithms directly.

## Customization
- **app.js**: Contains the core logic linking the chat UI to the abstract data types.
- **datastructures.js**: Contains the vanilla implementations of the `DynamicArray`, `Stack`, `LinkedList`, `HashMap`, and `HashSet` classes. Modify these classes to change the behavior or visualization.
- **style.css**: Update CSS custom properties for theming.

## License
Distributed under the MIT License. See `LICENSE` for more information.
